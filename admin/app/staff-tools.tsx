"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { BellOutlined, LogoutOutlined, LoadingOutlined } from "@ant-design/icons";
import { useFormStatus } from "react-dom";
import type { StaffInfo } from "./staff";
import { checkStaff, saveStaffName, signOut } from "./actions";
import s from "./admin.module.css";

function Logout() {
  const { pending } = useFormStatus();
  return <button disabled={pending} title="Sign out" aria-label="Sign out">
    {pending ? <LoadingOutlined/> : <LogoutOutlined/>}
  </button>;
}

export function StaffTools({ info }: { info: StaffInfo }) {
  const router = useRouter();
  const profile = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [offline, setOffline] = useState(false);
  const [error, setError] = useState("");
  const [saving, start] = useTransition();
  const initials = info.name.split(/\s+/).slice(0, 2).map(part => Array.from(part)[0]).join("").toUpperCase();

  useEffect(() => {
    let active = true;
    let busy = false;
    async function poll() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const fresh = await checkStaff();
        if (active) {
          setOffline(false);
          if (JSON.stringify(fresh) !== JSON.stringify(info)) router.refresh();
        }
      } catch {
        if (active) setOffline(true);
      } finally { busy = false; }
    }
    if (open) void poll();
    function refresh() {
      if (!document.hidden && !document.querySelector("dialog[open]")) router.refresh();
    }
    const timer = window.setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [info, open, router]);

  return <div className={s.tools}>
    <div onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }} onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
      <button title="Seller requests" aria-label={"Pending requests: " + info.count}
        aria-expanded={open} onClick={() => setOpen(!open)}>
        <BellOutlined/>{info.count > 0 && <sup>{info.count}</sup>}
      </button>
      {open && <div className={s.alerts}>
        <strong>Seller requests ({info.count})</strong>
        {offline && <p role="alert">Update failed. Retrying shortly.</p>}
        {!info.count && <p>No pending requests</p>}
        {info.pending.map(member => <Link key={member.id} onClick={() => setOpen(false)}
          href={{ pathname: "/", query: { tab: "Requests", q: member.email || member.name } }}>
          {member.name}<small>{member.email}</small>
        </Link>)}
        <Link href="/?tab=Requests" onClick={() => setOpen(false)}>View all requests</Link>
      </div>}
    </div>
    <button className={s.staff} aria-label={"Edit staff profile: " + info.name} title={info.name}
      onClick={() => { setError(""); profile.current?.querySelector("form")?.reset(); profile.current?.showModal(); }}>
      <span>{info.name}</span><b>{initials}</b>
    </button>
    <form action={signOut}><Logout/></form>
    <dialog className={s.profile} ref={profile} aria-label="Staff profile">
      <form onSubmit={event => {
        event.preventDefault();
        const name = String(new FormData(event.currentTarget).get("name"));
        start(async () => {
          try {
            const issue = await saveStaffName(name);
            if (issue) setError(issue);
            else profile.current?.close();
          } catch { setError("Could not save. Please try again."); }
        });
      }}>
        <h2>Staff profile</h2>
        <p>This name and avatar are shared by everyone using the admin key.</p>
        <label>Display name<input name="name" defaultValue={info.name} key={info.name} required minLength={2} maxLength={60}/></label>
        {error && <p role="alert">{error}</p>}
        <button type="button" onClick={() => profile.current?.close()}>Cancel</button>
        <button disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
      </form>
    </dialog>
  </div>;
}
