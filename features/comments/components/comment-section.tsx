"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card, Empty, Input, List, Popconfirm } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useAdStats } from "@/features/ads/components/ad-stats";
import { useAuth } from "@/features/auth/hooks/use-auth";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/utils";
import type { CommentDTO } from "../comments.types";

export function CommentSection({ adId, sellerId }: { adId: string; sellerId: string }) {
  const { user } = useAuth();
  const { commentsCount, addComments } = useAdStats();
  const [comments, setComments] = useState<CommentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");

  // Load now, then refresh every 15s while the tab is visible to show others' comments.
  useEffect(() => {
    const load = () => api.get<CommentDTO[]>(`/api/ads/${adId}/comments`).then(setComments).catch(() => {});
    load().finally(() => setLoading(false));
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 15_000);
    return () => clearInterval(timer);
  }, [adId]);

  const post = useAction(
    () => api.post<CommentDTO>(`/api/ads/${adId}/comments`, { text }),
    {
      success: "Comment posted",
      onSuccess: (c) => {
        setComments((prev) => [c, ...prev]);
        setText("");
        addComments(1);
      },
    },
  );

  const remove = useAction(
    (id: string) => api.delete(`/api/comments/${id}`).then(() => id),
    {
      success: "Comment deleted",
      onSuccess: (id) => {
        setComments((prev) => prev.filter((c) => c._id !== id));
        addComments(-1);
      },
    },
  );

  return (
    <Card id="comments" title={`Comments (${commentsCount})`}>
      {user ? (
        <div className="mb-4 flex flex-col gap-2">
          <Input.TextArea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ask the seller a question…"
            maxLength={500}
            showCount
            autoSize={{ minRows: 2, maxRows: 5 }}
          />
          <Button type="primary" className="self-end" loading={post.pending} disabled={!text.trim()} onClick={() => post.run()}>
            Post comment
          </Button>
        </div>
      ) : (
        <p className="mb-4 text-gray-500">
          <Link href="/login" className="font-semibold text-brand">Log in</Link> to comment.
        </p>
      )}

      <List
        loading={loading}
        dataSource={comments}
        locale={{ emptyText: <Empty description="No comments yet" /> }}
        renderItem={(c) => {
          const canDelete = user && (user.id === c.author._id || user.id === sellerId);
          return (
            <List.Item
              actions={canDelete ? [
                <Popconfirm key="del" title="Delete this comment?" onConfirm={() => remove.run(c._id)}>
                  <Button type="text" danger size="small" icon={<DeleteOutlined />} aria-label="Delete comment" />
                </Popconfirm>,
              ] : []}
            >
              <List.Item.Meta
                avatar={<UserAvatar name={c.author.name} src={c.author.avatar} />}
                title={
                  <span>
                    {c.author.name}
                    {c.author._id === sellerId && <span className="ml-2 text-xs text-brand">Seller</span>}
                    <span className="ml-2 text-xs font-normal text-gray-400">{timeAgo(c.createdAt)}</span>
                  </span>
                }
                description={<p className="whitespace-pre-line text-gray-700">{c.text}</p>}
              />
            </List.Item>
          );
        }}
      />
    </Card>
  );
}