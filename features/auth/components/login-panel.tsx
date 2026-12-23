"use client";

import { Suspense } from "react";
import Link from "next/link";
import { SafetyCertificateOutlined, UserOutlined } from "@ant-design/icons";
import { LoginForm } from "./login-form";

const options = [
  { admin: false, href: "/login", label: "User Login", Icon: UserOutlined },
  { admin: true, href: "/admin-login", label: "Admin Login", Icon: SafetyCertificateOutlined },
];

export function LoginPanel({ admin = false }: { admin?: boolean }) {
  return (
    <>
      <nav aria-label="Login type" className="mb-7 grid grid-cols-2 rounded-full bg-brand-light p-1">
        {options.map(({ admin: isAdmin, href, label, Icon }) => (
          <Link key={href} href={href} aria-current={admin === isAdmin ? "page" : undefined}
            className="flex items-center justify-center gap-1.5 rounded-full py-3 text-xs font-semibold text-brand-dark transition hover:bg-white/60 aria-[current=page]:bg-brand-dark aria-[current=page]:text-white aria-[current=page]:shadow-sm sm:text-sm">
            <Icon />{label}
          </Link>
        ))}
      </nav>
      <h1 className="text-center font-sans text-4xl font-bold tracking-tight text-brand-dark">{admin ? "Admin Login" : "Welcome"}</h1>
      <p className="mt-2 mb-7 text-center text-sm text-muted">
        {admin ? "Use your administrator account to access the dashboard." : "Log in to your account to continue."}
      </p>
      <Suspense fallback={<div className="min-h-80 animate-pulse rounded-xl bg-brand-light" />}>
        <LoginForm key={admin ? "admin" : "user"} admin={admin} />
      </Suspense>
    </>
  );
}
