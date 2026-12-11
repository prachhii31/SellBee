import { apiHandler } from "@/lib/api-handler";
import { HttpError } from "@/lib/response";
import { readImage } from "@/lib/storage";

export const GET = apiHandler({}, async ({ params }) => {
  const image = await readImage(params.name);
  if (!image) throw new HttpError(404, "Image not found");
  return new Response(new Uint8Array(image.data), {
    headers: { "Content-Type": image.type, "Cache-Control": "public, max-age=31536000, immutable" },
  });
});
