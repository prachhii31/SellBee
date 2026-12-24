import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

/**
 * Image storage. New uploads go to Cloudinary; readImage() still serves
 * any old photos saved in ./uploads before the switch.
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const CLOUDINARY_FOLDER = "sellbee/ads";

/** Uploads an image to Cloudinary and returns its public https URL. */
export async function saveImage(file: File, avatar = false): Promise<string> {
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_SECRET) {
    throw new Error("Cloudinary is not configured. Add the CLOUDINARY_* keys to .env.local");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const result = await new Promise<UploadApiResponse>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: avatar ? "sellbee/avatars" : CLOUDINARY_FOLDER,
          resource_type: "image",
          // Shrink huge phone photos on upload so storage stays small.
          transformation: avatar
            ? [{ width: 400, height: 400, crop: "fill" }]
            : [{ width: 1600, height: 1600, crop: "limit" }],
        },
        (error, res) => (error || !res ? reject(error ?? new Error("Upload failed")) : resolve(res)),
      )
      .end(buffer);
  });

  return result.secure_url;
}

/* ---------- Legacy: serve photos uploaded to ./uploads before Cloudinary ---------- */

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export async function readImage(name: string) {
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp|gif)$/.test(name)) return null;
  try {
    const data = await readFile(path.join(UPLOAD_DIR, name));
    const ext = name.split(".").pop()!;
    const type = Object.entries(EXT).find(([, e]) => e === ext)![0];
    return { data, type };
  } catch {
    return null;
  }
}
