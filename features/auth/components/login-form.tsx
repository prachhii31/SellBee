"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, Button, Divider, Form, Input } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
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

export function LoginForm({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const target = safeNext(searchParams.get("next"));
  const adminPath = /^\/admin(?:\/|$)/.test(target);
  const next = admin ? (adminPath ? target : "/admin") : (adminPath ? "/" : target);
  const googleError = GOOGLE_ERRORS[searchParams.get("error") ?? ""];

  const submit = useAction((values: LoginInput) => api.post<PublicUser>(admin ? "/api/auth/admin-login" : "/api/auth/login", values), {
    success: "Welcome back!",
    onSuccess: (user) => {
      setUser(user);
      router.replace(next);
      router.refresh();
    },
  });

  return (
    <Form<LoginInput> layout="vertical" size="large" onFinish={submit.run} requiredMark={false}>
      {googleError && <Alert className="mb-4" type="error" showIcon title={googleError} />}
      <Form.Item name="email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
        <Input aria-label="Email" placeholder="Email address" prefix={<MailOutlined />} autoComplete="email" />
      </Form.Item>
      <Form.Item name="password" rules={[{ required: true, message: "Enter your password" }]}>
        <Input.Password aria-label="Password" placeholder="Password" prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Button type="primary" htmlType="submit" className="mx-auto! flex! min-w-44! bg-brand-dark!" loading={submit.pending}>
        {admin ? "Log in as admin" : "Log in"}
      </Button>
      <Divider plain>or</Divider>
      <GoogleButton next={next} />
      {!admin && <p className="mt-4 text-center">
        New here? <Link className="font-semibold text-brand-dark!" href={`/register?next=${encodeURIComponent(next)}`}>Create an account</Link>
      </p>}
    </Form>
  );
}
