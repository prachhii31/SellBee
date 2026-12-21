"use client";

import { Button, Form, Input } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { api } from "@/lib/api";
import { useAction } from "@/hooks/use-action";
import type { ChangePasswordInput } from "../auth.schema";

/** The form has an extra "confirm" box that is checked here and never sent to the server. */
type FormValues = ChangePasswordInput & { confirmPassword: string };

export function ChangePasswordForm() {
  const [form] = Form.useForm<FormValues>();

  const save = useAction(
    ({ currentPassword, newPassword }: FormValues) =>
      api.patch("/api/auth/password", { currentPassword, newPassword }),
    { success: "Password changed", onSuccess: () => form.resetFields() },
  );

  return (
    <Form form={form} layout="vertical" size="large" requiredMark={false} onFinish={save.run}>
      <Form.Item
        name="currentPassword"
        label="Current password"
        rules={[{ required: true, message: "Enter your current password" }]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
      </Form.Item>
      <Form.Item
        name="newPassword"
        label="New password"
        rules={[{ required: true, min: 6, message: "At least 6 characters" }]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        name="confirmPassword"
        label="Confirm new password"
        dependencies={["newPassword"]} // re-check this box when "New password" changes
        rules={[
          { required: true, message: "Type the new password again" },
          ({ getFieldValue }) => ({
            validator: (_, value) =>
              !value || value === getFieldValue("newPassword")
                ? Promise.resolve()
                : Promise.reject(new Error("Passwords don't match")),
          }),
        ]}
      >
        <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={save.pending}>
        Change password
      </Button>
    </Form>
  );
}
