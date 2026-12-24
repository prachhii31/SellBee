"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ReloadOutlined } from "@ant-design/icons";
import { manageAd, memberActivity, type Metric } from "./activity";
import s from "./admin.module.css";

export function RefreshMembers() {
  const router = useRouter();
  const [loading, start] = useTransition();
  return <button className={s.refresh} disabled={loading} onClick={() => start(() => router.refresh())}>
    <ReloadOutlined spin={loading}/> {loading ? "Refreshing..." : "Refresh"}
  </button>;
}

type Props = { id: string; name: string; market: string; counts: Record<Metric, number> };
export function Activity({ id, name, market, counts }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [metric, setMetric] = useState<Metric>("Saved");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Awaited<ReturnType<typeof memberActivity>>>();
  const [loading, start] = useTransition();
  function show(key: Metric, next = 1) {
    setMetric(key);
    setPage(next);
    setData(undefined);
    if (!dialog.current?.open) dialog.current?.showModal();
    start(async () => {
      try { setData(await memberActivity(id, key, next)); }
      catch { setData(undefined); }
    });
  }
  return <>{(Object.keys(counts) as Metric[]).map(key => <td key={key}>
    {counts[key] ? <button className={s.metric} disabled={loading} onClick={() => show(key)}
      aria-label={name + " - " + key + " (" + counts[key] + ")"}>{counts[key]}</button> : "0"}
    {key === "Saved" && <dialog className={s.activity} ref={dialog} aria-label={metric + " - " + name}>
      <header><h2>{metric} ({counts[metric]})</h2><button onClick={() => dialog.current?.close()}>Close</button></header>
      <p>{name}</p>
      {metric === "Chat messages" && <p>Messages in buyer conversations, grouped by listing.</p>}
      {loading ? <p>Loading...</p> : !data ? <button onClick={() => show(metric, page)}>Could not load. Retry</button> :
        <>
          {!data.items.length && <p>No records on this page.</p>}
          {data.items.map(item => <article key={item.id}>
            {item.status === "Unavailable" || item.status === "Off" ? item.title : <a href={market + "/ads/" + item.id} target="_blank" rel="noreferrer">{item.title}</a>}
            <small>{item.messages && item.messages + " messages / "}{item.status} / {item.date}</small>
            {item.details && <ListingControls seller={id} item={item} reload={removed =>
              show(metric, removed && data.items.length === 1 && page > 1 ? page - 1 : page)
            }/>}
          </article>)}
          {(page > 1 || data.more) && <footer>
            {page > 1 && <button onClick={() => show(metric, page - 1)}>Previous</button>}
            Page {page}
            {data.more && <button onClick={() => show(metric, page + 1)}>Next</button>}
          </footer>}
        </>}
    </dialog>}
  </td>)}</>;
}

type Listing = Awaited<ReturnType<typeof memberActivity>>["items"][number];

function ListingControls({ seller, item, reload }: {
  seller: string; item: Listing; reload: (removed: boolean) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  if (!item.details) return null;
  const { price, description, hidden } = item.details;

  function run(action: Parameters<typeof manageAd>[2], form?: FormData) {
    if (action === "delete" && !window.confirm("Permanently delete " + item.title + "? This cannot be undone.")) return;
    start(async () => {
      setError("");
      try {
        const issue = await manageAd(seller, item.id, action, form);
        if (issue) setError(issue);
        else reload(action === "delete");
      } catch { setError("Could not complete the change. Refresh and try again."); }
    });
  }

  return <fieldset disabled={busy} className={s.adTools}>
    {editing ? <form onSubmit={event => {
      event.preventDefault();
      run("edit", new FormData(event.currentTarget));
    }}>
      <label>Title<input name="title" required minLength={5} maxLength={100} defaultValue={item.title}/></label>
      <label>Price (INR)<input name="price" type="number" min={0} step="0.01" required defaultValue={price}/></label>
      <label>Description<textarea rows={4} name="description" required minLength={10} maxLength={4000} defaultValue={description}/></label>
      <button>Save changes</button>
      <button type="button" onClick={() => setEditing(false)}>Cancel</button>
    </form> : <>
      <button role="switch" aria-label={"Visibility for " + item.title} aria-checked={!hidden}
        onClick={() => run(hidden ? "show" : "hide")}>{hidden ? "Ad off" : "Ad on"}</button>
      <button onClick={() => setEditing(true)}>Edit ad</button>
      <button className={s.danger} onClick={() => run("delete")}>Delete ad</button>
    </>}
    {error && <p role="alert">{error}</p>}
  </fieldset>;
}
