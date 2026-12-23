"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "antd";
import { MessageOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";

export function ChatLink({ signedIn }: { signedIn: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!signedIn) return;
    let version = 0;
    function refresh() {
      if (document.hidden) return;
      const current = ++version;
      api.get<number>("/api/chat?unread=1")
        .then(value => { if (current === version) setCount(value); })
        .catch(() => {});
    }
    refresh();
    const timer = setInterval(refresh, 15000);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("beezo-chat-read", refresh);
    return () => {
      version++;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("beezo-chat-read", refresh);
    };
  }, [signedIn]);

  return (
    <Link href="/chat" aria-label={count ? "Chat, " + count + " unread" : "Chat"}
      className="flex flex-col items-center text-ink hover:text-brand">
      <Badge count={count} size="small">
        <MessageOutlined className="text-2xl" />
      </Badge>
      <span className="hidden text-xs font-medium text-brand-dark sm:block">Chat</span>
    </Link>
  );
}
