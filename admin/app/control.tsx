"use client";

import { useRef, useState, useTransition } from "react";
import { EyeOutlined, EyeInvisibleOutlined, EditOutlined, DeleteOutlined } from "@ant-design/icons";
import { changeMember } from "./actions";
import s from "./admin.module.css";

type Member = {
  id: string; blocked: boolean; deleted: boolean; name: string;
  buyer: boolean; seller: boolean; email: string; phone: string; access: string;
};
type Change = Parameters<typeof changeMember>[1];

export function Control({ id, blocked, deleted, name, buyer, seller, email, phone, access }: Member) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(false);
  const label = visible ? "Unview" : "View";
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  function edit() {
    dialog.current?.querySelector("form")?.reset();
    setError("");
    dialog.current?.showModal();
  }
  function run(change: Change, prompt: string, form?: FormData) {
    if (prompt && !window.confirm(name + " (" + email + ")\n" + prompt)) return;
    setError("");
    start(async () => {
      try {
        const issue = await changeMember(id, change, form);
        if (issue) setError(issue);
        else dialog.current?.close();
      } catch {
        setError("Could not save. Refresh and try again.");
      }
    });
  }
  return <div className={s.controls}>
    <fieldset disabled={pending}>
      <button title={label + " member"} aria-label={label + " " + name}
        aria-expanded={visible} aria-controls={"details-" + id}
        onClick={() => setVisible(value => !value)}>
        {visible ? <EyeInvisibleOutlined/> : <EyeOutlined/>}
      </button>
      {deleted ? <button onClick={() => run("restore", "Restore to Blocked for review?")}>Restore</button> : <>
        <button title="Edit member" aria-label={"Edit " + name} onClick={edit}><EditOutlined/></button>
        <button title="Delete member" aria-label={"Delete " + name} className={s.danger}
          onClick={() => run("delete", "Move to Deleted and disable access? Listings stay visible. You can restore this account later.")}><DeleteOutlined/></button>
        {!blocked && access !== "approved" &&
          <button onClick={() => run("approve", "Allow this member to upload and publish listings?")}>Approve</button>}
        {(access === "pending" || access === "approved") &&
          <button onClick={() => run("deny", "Disable selling? Existing listings will remain visible.")}>{access === "approved" ? "Revoke" : "Deny"}</button>}
        <button onClick={() => run(blocked ? "unblock" : "block", blocked ? "Resume account access?" : "Block account access? Existing listings will remain visible.")}>{blocked ? "Unblock" : "Block"}</button>
      </>}
    </fieldset>
    <div id={"details-" + id} hidden={!visible} className={s.memberDetails}>
      <strong>{name}</strong>
      <div>{email || "No email"}</div>
      <div>Elite Buyer: {buyer ? "On" : "Off"}</div>
      <div>Elite Seller: {seller ? "On" : "Off"}</div>
      <div>Phone: {phone || "Not provided"}</div>
      <div>Account: {deleted ? "Deleted" : blocked ? "Blocked" : "Active"}</div>
      <div>Seller access: {access === "none" ? "Not requested" : access}</div>
    </div>
    {error && <p role="alert">{error}</p>}
    <dialog ref={dialog} aria-label="Edit member" onClose={() => setError("")}>
      <h2>Edit member</h2>

      <form onSubmit={event => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        form.set("previousEmail", email);
        form.set("previousPhone", phone);
        if (form.has("buyer") !== buyer) form.set("buyerChanged", "1");
        if (form.has("seller") !== seller) form.set("sellerChanged", "1");
        const nextEmail = String(form.get("email")).trim().toLowerCase();
        const warnings = [];
        if (email !== nextEmail) warnings.push(nextEmail
          ? "Change the sign-in email to " + nextEmail + "?"
          : "Remove the email? Password sign-in will be unavailable until an email is restored.");
        if (phone && !String(form.get("phone")).trim()) warnings.push("Remove the phone number?");
        run("edit", warnings.join("\n"), form);
      }}>
        <label>Name<input name="name" required minLength={2} maxLength={60} defaultValue={name}/></label>
        <label>Email<input type="email" name="email" defaultValue={email}/></label>
        <button type="button" className={s.clear} onClick={event => {
          const field = event.currentTarget.form?.elements.namedItem("email");
          if (field instanceof HTMLInputElement) field.value = "";
        }}>Remove email</button>
        <label>Phone<input type="tel" name="phone" maxLength={15} defaultValue={phone}/></label>
        <button type="button" className={s.clear} onClick={event => {
          const field = event.currentTarget.form?.elements.namedItem("phone");
          if (field instanceof HTMLInputElement) field.value = "";
        }}>Remove phone</button>
        <h3>Subscriptions</h3>
        <label className={s.switch}>Elite Buyer<input type="checkbox" role="switch" name="buyer" defaultChecked={buyer}/></label>
        <label className={s.switch}>Elite Seller<input type="checkbox" role="switch" name="seller" defaultChecked={seller}/></label>
        <small>Changes membership access only. No charges or refunds.</small>
        <button disabled={pending}>Save changes</button>
      </form>
      {error && <p role="alert">{error}</p>}
      <button disabled={pending} onClick={() => dialog.current?.close()}>Close</button>
    </dialog>
  </div>;
}
