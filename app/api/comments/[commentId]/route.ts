import { apiHandler } from "@/lib/api-handler";
import { deleteComment } from "@/features/comments/comments.service";

export const DELETE = apiHandler({ auth: true }, ({ params, userId }) => deleteComment(params.commentId, userId));
