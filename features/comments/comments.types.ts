export type CommentDTO = {
  _id: string;
  text: string;
  createdAt: string;
  author: { _id: string; name: string; avatar?: string };
};