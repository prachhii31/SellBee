import "server-only";
import { connectDB } from "@/lib/db";
import { HttpError } from "@/lib/response";
import { serialize } from "@/lib/utils";
import { isObjectId } from "@/lib/validation";
import { Ad } from "@/features/ads/ad.model";
import "@/features/auth/user.model"; // registers User for populate()
import { notify } from "@/features/notifications/notifications.service";
import { Comment } from "./comment.model";
import type { CommentDTO } from "./comments.types";

const AUTHOR = { path: "author", select: "name avatar" };

export async function listComments(adId: string): Promise<CommentDTO[]> {
  if (!isObjectId(adId)) return [];
  await connectDB();
  const rows = await Comment.find({ ad: adId }).sort({ createdAt: -1 }).limit(100).populate(AUTHOR).lean();
  return serialize<CommentDTO[]>(rows);
}

export async function addComment(userId: string, adId: string, text: string): Promise<CommentDTO> {
  await connectDB();
  const ad = isObjectId(adId) ? await Ad.findById(adId).select("seller").lean() : null;
  if (!ad) throw new HttpError(404, "Ad not found");

  const comment = await Comment.create({ ad: adId, author: userId, text });
  await Ad.updateOne({ _id: adId }, { $inc: { commentsCount: 1 } });
  // Tell the seller (skipped automatically if the seller commented on their own ad).
  await notify({ user: String(ad.seller), actor: userId, type: "comment", ad: adId, text });

  await comment.populate(AUTHOR);
  return serialize<CommentDTO>(comment.toObject());
}

/** The comment's author or the ad's seller may delete it. */
export async function deleteComment(commentId: string, userId: string) {
  if (!isObjectId(commentId)) throw new HttpError(404, "Comment not found");
  await connectDB();

  const comment = await Comment.findById(commentId);
  if (!comment) throw new HttpError(404, "Comment not found");

  const ad = await Ad.findById(comment.ad).select("seller").lean();
  const isAuthor = String(comment.author) === userId;
  const isSeller = ad && String(ad.seller) === userId;
  if (!isAuthor && !isSeller) throw new HttpError(403, "You can't delete this comment");

  await comment.deleteOne();
  await Ad.updateOne({ _id: comment.ad, commentsCount: { $gt: 0 } }, { $inc: { commentsCount: -1 } });
  return { _id: commentId };
}