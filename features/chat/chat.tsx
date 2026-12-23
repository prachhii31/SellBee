"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Input, InputNumber } from "antd";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Entry, Summary, Thread } from "./chat.types";

function useLive<T>(url: string, merge?: (previous: T, result: T) => T) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const request = useRef(0);
  const refresh = useCallback(async () => {
    if (!url) return;
    const id = ++request.current;
    try {
      const result = await api.get<T>(url);
      if (id === request.current) {
        setData(previous => previous && merge ? merge(previous, result) : result);
        setError("");
      }
    } catch (err) {
      if (id === request.current) setError((err as Error).message);
    }
  }, [url, merge]);
  useEffect(() => {
    const poll = () => { if (!document.hidden) void refresh(); };
    poll();
    const timer = setInterval(poll, 4000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [refresh]);
  return { data, error, refresh };
}

function mergeThread(previous: Thread, result: Thread) {
  const first = result.messages[0]?.id;
  const overlap = previous.messages.findIndex(entry => entry.id === first);
  if (overlap < 1) return result;
  return {
    ...result,
    more: previous.more,
    messages: [...previous.messages.slice(0, overlap), ...result.messages],
  };
}

export function Chat({ thread, offer, listing }: { listing: string | null; thread: string; offer: boolean }) {
  const scope = listing ? "?listing=" + listing : "";
  const inbox = useLive<Summary[]>("/api/chat" + scope);
  const current = useLive<Thread>(thread ? "/api/chat?" + thread : "", mergeThread);
  const room = current.data;
  const [text, setText] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [pricing, setPricing] = useState(offer);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<Entry[]>([]);
  const [complete, setComplete] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const last = room?.messages.at(-1)?.id;
  const refreshInbox = inbox.refresh;

  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [last]);

  useEffect(() => {
    if (!room || document.hidden || !room.messages.some(m => !m.mine && !m.read)) return;
    api.patch("/api/chat", { ad: room.ad, buyer: room.buyer, through: last })
      .then(() => { window.dispatchEvent(new Event("beezo-chat-read")); return refreshInbox(); }).catch(() => {});
  }, [room, last, refreshInbox]);

  async function older() {
    const before = history[0]?.id ?? room?.messages[0]?.id;
    if (!before || loadingOlder) return;
    setLoadingOlder(true);
    setError("");
    try {
      const result = await api.get<Thread>("/api/chat?" + thread + "&before=" + before);
      const height = list.current?.scrollHeight ?? 0;
      setHistory(prev => [...result.messages, ...prev]);
      setComplete(!result.more);
      requestAnimationFrame(() => {
        if (list.current) list.current.scrollTop += list.current.scrollHeight - height;
      });
    } catch (err) {
      setError((err as Error).message);
    } finally { setLoadingOlder(false); }
  }

  async function send() {
    if (!room || pending || (pricing ? !amount : !text.trim())) return;
    setPending(true);
    setError("");
    try {
      await api.post("/api/chat", { ad: room.ad, buyer: room.buyer, ...(pricing ? { offer: amount } : { text: text.trim() }) });
      if (pricing) setAmount(null);
      else setText("");
      setPricing(false);
      await Promise.all([current.refresh(), inbox.refresh()]);
    } catch (err) {
      setError((err as Error).message);
    } finally { setPending(false); }
  }

  const entries = [...new Map([...history, ...(room?.messages ?? [])].map(m => [m.id, m])).values()];
  return (
    <div className="mx-auto w-[94%] max-w-6xl py-7 md:py-10">
      <h1 className="market-title mb-6">Chats</h1>
      <div className="market-panel grid overflow-hidden md:grid-cols-[32%_1fr]">
        <nav aria-label="Conversations" className={`max-h-[68dvh] overflow-y-auto border-line md:border-r ${thread ? "hidden md:block" : ""}`}>
          <h2 className="border-b border-line bg-blue-50 p-5 text-lg font-bold text-brand-dark">{listing ? "Listing conversations" : "Inbox"}</h2>
          {listing && <Link href="/chat" className="block p-4 text-brand-dark underline">All chats</Link>}
          {inbox.error && <p role="alert" className="p-4">{inbox.error}</p>}
          {!inbox.data && !inbox.error && <p className="p-4">Loading chats...</p>}
          {inbox.data?.length === 0 && <p className="p-5 text-muted">{listing ? "No buyers have messaged about this ad yet." : "No messages yet. Open a listing to chat with a seller."}</p>}
          {inbox.data?.map(item => {
            const key = "ad=" + item.ad + "&buyer=" + item.buyer;
            const selected = room?.ad === item.ad && room.buyer === item.buyer;
            return (
              <Link key={key} href={"/chat?" + key + (listing ? "&listing=" + listing : "")} aria-current={selected ? "page" : undefined}
                className="block border-b border-line p-4 hover:bg-brand-light aria-[current=page]:bg-brand-light">
                {item.unread > 0 && <span className="float-right rounded-full bg-brand-dark px-2 text-sm text-white">{item.unread}</span>}
                <strong className="block truncate">{item.name}</strong>
                <p className="truncate text-sm">{item.title}</p>
                <p className="truncate text-sm text-muted">{item.offer ? "Offer " + formatPrice(item.offer) : item.text}</p>
              </Link>
            );
          })}
        </nav>
        {!thread ? (
          <div className="hidden min-h-96 place-items-center bg-brand-light/40 text-muted md:grid">Choose a conversation to see messages.</div>
        ) : (
          <section className="flex min-w-0 flex-col">
            <Link href={"/chat" + scope} className="p-3 text-brand-dark md:hidden">← Inbox</Link>
            {current.error && <p role="alert" className="p-4 text-danger">{current.error}</p>}
            {!room && !current.error && <p className="p-4">Loading conversation...</p>}
            {room && <>
              <div className="border-b border-line p-4">
                <strong>{room.name}</strong>
                <Link className="block truncate text-sm text-brand-dark underline" href={"/ads/" + room.ad}>{room.title} · {formatPrice(room.price)}</Link>
              </div>
              <div ref={list} role="log" aria-label="Messages" className="h-[40dvh] space-y-3 overflow-y-auto bg-[#f2f6fc] p-4 [overflow-anchor:none]">
                {room.more && !complete && <Button loading={loadingOlder} onClick={older}>Earlier messages</Button>}
                {!entries.length && <p className="text-center text-sm text-muted">Start a conversation about this listing.</p>}
                {entries.map(m => (
                  <div key={m.id} className={`w-fit max-w-[85%] rounded-2xl px-4 py-2 shadow-sm ${m.mine ? "ml-auto rounded-br-sm bg-blue-100 text-blue-950" : "rounded-bl-sm bg-white"}`}>
                    {m.offer ? <strong>Offer · {formatPrice(m.offer)}</strong> : <p className="whitespace-pre-wrap break-words">{m.text}</p>}
                    <p className="mt-1 text-xs text-muted">{new Date(m.time).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}{m.mine && m.read && " · Read"}</p>
                  </div>
                ))}
              </div>
              {error && <p role="alert" className="px-4 text-danger">{error}</p>}
              {room.active ? (
                <form className="space-y-3 p-3" onSubmit={e => { e.preventDefault(); void send(); }}>
                  <div className="flex flex-wrap gap-2">
                    <Button htmlType="button" disabled={pending} onClick={() => setPricing(!pricing)}>{pricing ? "Write a message" : "Make offer"}</Button>
                    {!pricing && !entries.length && <Button htmlType="button" onClick={() => setText("Hi, is this still available?")}>Is this available?</Button>}
                  </div>
                  <div className="flex gap-2">
                    {pricing ? <InputNumber aria-label="Offer in rupees" className="min-w-0 flex-1" prefix="₹" min={1} max={999999999} precision={0} value={amount} onChange={setAmount} disabled={pending} placeholder="Your offer" />
                      : <Input aria-label="Message" value={text} maxLength={1000} disabled={pending} onChange={e => setText(e.target.value)} placeholder="Write a message" />}
                    <Button type="primary" htmlType="submit" loading={pending} disabled={pricing ? !amount : !text.trim()}>{pricing ? "Send offer" : "Send"}</Button>
                  </div>
                </form>
              ) : <p className="p-4">This conversation is closed.</p>}
            </>}
          </section>
        )}
      </div>
    </div>
  );
}
