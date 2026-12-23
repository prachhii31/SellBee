import "server-only";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { createSession, deleteSession, getSessionUserId } from "@/lib/session";
import { User } from "./user.model";
import { isObjectId } from "@/lib/validation";
import type { ChangePasswordInput, LoginInput, RegisterInput, UpdateProfileInput } from "./auth.schema";
import type { PublicUser, SellerProfile } from "./auth.types";
import type { GoogleProfile } from "./google";

function toPublicUser(user: {
  _id: unknown;
  name: string;
  email: string;
  phone?: string | null;
  avatar?: string | null;
  role?: string | null;
  createdAt: Date;
}): PublicUser {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone ?? undefined,
    avatar: user.avatar ?? undefined,
    role: user.role === "admin" ? "admin" : "user",
    createdAt: user.createdAt.toISOString(),
  };
}

export async function register(input: RegisterInput) {
  await connectDB();
  if (await User.exists({ email: input.email })) {
    throw new HttpError(409, "An account with this email already exists");
  }
  const user = await User.create({
    ...input,
    phone: input.phone || undefined,
    password: await bcrypt.hash(input.password, 10),
  });
  await createSession(String(user._id));
  return toPublicUser(user);
}

export async function login(input: LoginInput, admin = false) {
  await connectDB();
  const user = await User.findOne({ email: input.email }).select("+password");
  if ((user?.role === "admin") !== admin) throw new HttpError(401, "Invalid email or password");
  if (user && !user.password) {
    throw new HttpError(400, 'This account uses Google sign-in. Click "Continue with Google"');
  }
  if (!user?.password || !(await bcrypt.compare(input.password, user.password))) {
    throw new HttpError(401, "Invalid email or password");
  }
  if (user.isBlocked) throw new HttpError(403, "Your account has been blocked");
  await createSession(String(user._id));
  return toPublicUser(user);
}

export const logout = deleteSession;

export async function getCurrentUser(): Promise<PublicUser | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;
  await connectDB();
  const user = await User.findById(userId).lean();
  return user ? toPublicUser(user) : null;
}

/** Updates the signed-in user's name, phone and photo. */
export async function updateProfile(userId: string, input: UpdateProfileInput) {
  await connectDB();
  const user = await User.findById(userId);
  if (!user) throw new HttpError(404, "User not found");

  user.name = input.name;
  // "" (empty box) → undefined → Mongoose REMOVES the field from the document
  user.phone = input.phone || undefined;
  user.avatar = input.avatar || undefined;
  await user.save();

  return toPublicUser(user);
}

/** Changes the signed-in user's password after checking the current one. */
export async function changePassword(userId: string, input: ChangePasswordInput) {
  await connectDB();
  const user = await User.findById(userId).select("+password");
  if (!user) throw new HttpError(404, "User not found");
  if (!user.password) throw new HttpError(400, "You signed up with Google, so there's no password to change");
  if (!(await bcrypt.compare(input.currentPassword, user.password))) {
    throw new HttpError(400, "Current password is incorrect");
  }
  user.password = await bcrypt.hash(input.newPassword, 10);
  await user.save();
  return null;
}

/** What anyone can see about a seller (no email or phone). */
export async function getSellerProfile(id: string): Promise<SellerProfile | null> {
  if (!isObjectId(id)) return null;
  await connectDB();
  const user = await User.findById(id).select("name avatar createdAt").lean();
  if (!user) return null;
  return {
    id: String(user._id),
    name: user.name,
    avatar: user.avatar ?? undefined,
    createdAt: user.createdAt.toISOString(),
  };
}

/**
 * Signs in with a Google account:
 * 1. Google id seen before → that user.
 * 2. Same (Google-verified) email as an existing account → link Google to it.
 * 3. Otherwise → create a new account (no password).
 */
export async function loginWithGoogle(profile: GoogleProfile, admin = false) {
  await connectDB();
  let user = await User.findOne({ googleId: profile.sub });

  if (!user && profile.email_verified) {
    user = await User.findOne({ email: profile.email.toLowerCase() });
  }
  if ((user?.role === "admin") !== admin) throw new HttpError(403, "Incorrect sign-in portal");
  if (user && user.googleId !== profile.sub) {
      user.googleId = profile.sub;
      user.avatar ??= profile.picture; // keep a photo they already chose
      await user.save();
  }
  if (!user) {
    if (!profile.email_verified) throw new HttpError(400, "Your Google email is not verified");
    user = await User.create({
      name: profile.name || profile.email.split("@")[0],
      email: profile.email.toLowerCase(),
      avatar: profile.picture,
      googleId: profile.sub,
    });
  }

  if (user.isBlocked) throw new HttpError(403, "Your account has been blocked");
  await createSession(String(user._id));
  return toPublicUser(user);
}
