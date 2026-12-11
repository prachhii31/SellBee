"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Form, Input } from "antd";
import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import type { LoginInput } from "../auth.schema";
import type { PublicUser } from "../auth.types";
import { useAuth } from "../hooks/use-auth";

/** Only follow same-site relative redirects. */
export function safeNext(next: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/";
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const next = safeNext(searchParams.get("next"));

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
      <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
        <Input prefix={<MailOutlined />} autoComplete="email" />
      </Form.Item>
      <Form.Item name="password" label="Password" rules={[{ required: true, message: "Enter your password" }]}>
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Button type="primary" htmlType="submit" block loading={submit.pending}>
        Login
      </Button>
      <p className="mt-4 text-center">
        New here? <Link href={`/register?next=${encodeURIComponent(next)}`}>Create an account</Link>
      </p>
    </Form>
  );
}
