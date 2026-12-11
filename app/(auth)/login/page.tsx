import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth/components/login-form";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Login</h1>
      {/* LoginForm reads ?next= from the URL, which is request-time data */}
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
