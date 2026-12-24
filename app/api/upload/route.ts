import { apiHandler } from "@/lib/api-handler";
import { requireSeller } from "@/features/auth/seller-access";
import { HttpError } from "@/lib/response";
import { saveImage } from "@/lib/storage";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/config/constants";

export const POST = apiHandler({ auth: true, status: 201 }, async ({ req, userId }) => {
  const avatar = req.nextUrl.searchParams.get("purpose") === "avatar";
  if (!avatar) await requireSeller(userId);
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) throw new HttpError(400, "No file uploaded");
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) throw new HttpError(400, "Only JPG, PNG, WEBP or GIF images are allowed");
  if (file.size > MAX_UPLOAD_BYTES) throw new HttpError(400, "Image must be smaller than 5 MB");
  return { url: await saveImage(file, avatar) };
});
