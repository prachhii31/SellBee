import { apiHandler } from "@/lib/api-handler";
import { createCommentSchema } from "@/features/comments/comments.schema";
import { addComment, listComments } from "@/features/comments/comments.service";

export const GET = apiHandler({}, ({ params }) => listComments(params.id));

export const POST = apiHandler(
  { auth: true, body: createCommentSchema, status: 201 },
  ({ params, userId, body }) => addComment(userId, params.id, body.text),
);
