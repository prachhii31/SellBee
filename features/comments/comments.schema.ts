import { z } from "zod";

export const createCommentSchema = z.object({
  text: z.string().trim().min(1, "Comment can't be empty").max(500, "Max 500 characters"),
});
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
