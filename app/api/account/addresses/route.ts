import { addressChange } from "@/features/addresses/address.schema";
import { User } from "@/features/auth/user.model";
import { apiHandler } from "@/lib/api-handler";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";

export const GET = apiHandler({ auth: true }, async ({ userId }) => {
  await connectDB();
  const user = await User.findOne({ _id: userId, isBlocked: { $ne: true } })
    .select("buyerAddress sellerAddress").lean();
  if (!user) throw new HttpError(403, "Account unavailable");
  return Response.json({
    success: true,
    data: { buyer: user.buyerAddress, seller: user.sellerAddress },
  }, { headers: { "Cache-Control": "private, no-store" } });
});

export const PATCH = apiHandler({ auth: true, body: addressChange }, async ({ userId, body }) => {
  await connectDB();
  const field = body.role === "buyer" ? "buyerAddress" : "sellerAddress";
  const result = await User.updateOne(
    { _id: userId, isBlocked: { $ne: true } },
    body.address ? { $set: { [field]: body.address } } : { $unset: { [field]: 1 } },
    { runValidators: true },
  );
  if (!result.matchedCount) throw new HttpError(403, "Account unavailable");
  return body;
});
