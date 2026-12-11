import type { Metadata } from "next";
import { Suspense } from "react";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Create your account</h1>
      <Suspense>
        <RegisterForm />
      </Suspense>
    </>
  );
}
