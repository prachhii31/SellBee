"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Divider, Form, Input } from "antd";
import { LockOutlined, MailOutlined, PhoneOutlined, UserOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import { safeNext } from "@/lib/utils";
import type { RegisterInput } from "../auth.schema";
import type { PublicUser } from "../auth.types";
import { useAuth } from "../hooks/use-auth";
import { GoogleButton } from "./google-button";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();
  const next = safeNext(searchParams.get("next"));

  const submit = useAction((values: RegisterInput) => api.post<PublicUser>("/api/auth/register", values), {
    success: "Account created!",
    onSuccess: (user) => {
      setUser(user);
      router.replace(next);
      router.refresh();
    },
  });

  return (
    <Form<RegisterInput> layout="vertical" size="large" onFinish={submit.run} requiredMark={false}>
      <GoogleButton next={next} />
      <Divider plain>or sign up with email</Divider>
      <Form.Item name="name" label="Full name" rules={[{ required: true, min: 2, message: "Enter your name" }]}>
        <Input prefix={<UserOutlined />} autoComplete="name" />
      </Form.Item>
      <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
        <Input prefix={<MailOutlined />} autoComplete="email" />
      </Form.Item>
      <Form.Item name="phone" label="Phone (shown to buyers)">
        <Input prefix={<PhoneOutlined />} autoComplete="tel" />
      </Form.Item>
      <Form.Item
        name="password"
        label="Password"
        rules={[{ required: true, min: 6, message: "At least 6 characters" }]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Button type="primary" htmlType="submit" block loading={submit.pending}>
        Create account
      </Button>
      <p className="mt-4 text-center">
        Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`}>Login</Link>
      </p>
    </Form>
  );
}
