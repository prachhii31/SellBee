"use client";

import { useState, type ReactNode } from "react";
import s from "./admin.module.css";

export function Sidebar({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <aside>
    <button className={s.toggle} aria-controls="admin-menu" aria-expanded={open}
      onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
    <div id="admin-menu" className={s.menu} data-open={open}>{children}</div>
  </aside>;
}
