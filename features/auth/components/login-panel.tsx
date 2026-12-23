import { Suspense } from "react";
import { LoginForm } from "./login-form";

export function LoginPanel() {
  return (
    <Suspense fallback={<div className="min-h-96 animate-pulse rounded-3xl bg-brand-light" />}>
      <LoginForm />
    </Suspense>
  );
}
