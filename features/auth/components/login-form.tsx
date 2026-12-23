"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, Button, Divider, Form, Input } from "antd";
import { LockOutlined, MailOutlined, ShoppingOutlined, ShopOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import { safeNext } from "@/lib/utils";
import type { LoginInput } from "../auth.schema";
import type { PublicUser } from "../auth.types";
import { useAuth } from "../hooks/use-auth";
import { GoogleButton } from "./google-button";

/** Messages for ?error= codes set by the Google login routes. */
const GOOGLE_ERRORS: Record<string, string> = {
  google_cancelled: "Google sign-in was cancelled.",
  google_failed: "Google sign-in failed. Please try again.",
  google_not_configured: "Google sign-in isn't set up on this site yet.",
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const returnTo = safeNext(searchParams.get("next"));
  const sellerPage = /^\/(my-ads|post)(?:[/?]|$)|^\/ads\/[^/]+\/edit(?:[/?]|$)/.test(returnTo);
  const [seller, setSeller] = useState(sellerPage);
  const next = seller === sellerPage && returnTo !== "/" ? returnTo : seller ? "/my-ads" : "/search";
  const googleError = GOOGLE_ERRORS[searchParams.get("error") ?? ""];

  const submit = useAction((values: LoginInput) => api.post<PublicUser>("/api/auth/login", values), {
    success: "Welcome back!",
    onSuccess: (user) => {
      setUser(user);
      router.replace(next);
      router.refresh();
    },
  });

  return (
    <Form<LoginInput> layout="vertical" size="large" onFinish={submit.run} requiredMark={false}>
      <div role="group" aria-label="Login mode" className="mb-7 grid grid-cols-2 gap-1 rounded-full bg-brand-light p-1">
        {[{ label: "Buyer Login", icon: ShoppingOutlined, selling: false },
          { label: "Seller Login", icon: ShopOutlined, selling: true }].map(({ label, icon: Icon, selling }) => (
          <button
            key={label}
            type="button"
            aria-pressed={seller === selling}
            disabled={submit.pending}
            onClick={() => setSeller(selling)}
            className="flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold text-brand-dark transition-colors hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand aria-pressed:bg-brand-dark aria-pressed:text-white aria-pressed:shadow-sm sm:text-[14px]"
          >
            <Icon aria-hidden /> {label}
          </button>
        ))}
      </div>
      <h1 className="text-center text-4xl font-bold tracking-tight text-brand-dark">Welcome</h1>
      <p aria-live="polite" className="mt-2 mb-6 text-center text-base text-muted">
        {seller ? "Manage your listings and chat with buyers." : "Save your favourites and chat with sellers."}
      </p>
      {googleError && <Alert className="mb-4" type="error" showIcon title={googleError} />}
      <Form.Item name="email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
        <Input aria-label="Email" placeholder="Email address" prefix={<MailOutlined />} autoComplete="email" />
      </Form.Item>
      <Form.Item name="password" rules={[{ required: true, message: "Enter your password" }]}>
        <Input.Password aria-label="Password" placeholder="Password" prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Button type="primary" htmlType="submit" className="mx-auto! flex! min-[301px]:min-w-44! bg-brand-dark!" loading={submit.pending}>
        {seller ? "Log in as seller" : "Log in as buyer"}
      </Button>
      <Divider plain>or</Divider>
      <GoogleButton next={next} />
      <p className="mt-4 text-center">
        New here? <Link className="font-semibold text-brand-dark!" href={`/register?next=${encodeURIComponent(next)}`}>Create an account</Link>
      </p>
    </Form>
  );
}
