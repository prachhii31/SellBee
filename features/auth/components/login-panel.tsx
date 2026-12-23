"use client";

import { Suspense } from "react";
import { LoginForm } from "./login-form";

export function LoginPanel() {
  return (
    <>
      <h1 className="text-center font-sans text-4xl font-bold tracking-tight text-brand-dark">Welcome</h1>
      <p className="mt-2 mb-7 text-center text-sm text-muted">
        Log in to your account to continue.
      </p>
      <Suspense fallback={<div className="min-h-80 animate-pulse rounded-xl bg-brand-light" />}>
        <LoginForm />
      </Suspense>
    </>
  );
}
