"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Form, Input, Skeleton, Upload, type UploadProps } from "antd";
import { CameraOutlined, MailOutlined, PhoneOutlined, UserOutlined } from "@ant-design/icons";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/config/constants";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { UpdateProfileInput } from "../auth.schema";
import type { PublicUser } from "../auth.types";
import { useAuth } from "../hooks/use-auth";

/** What /api/upload sends back. */
type UploadResponse = { success: boolean; data?: { url: string }; error?: string };

export function ProfileForm() {
  const router = useRouter();
  const { message } = App.useApp();
  const { user, loading, setUser } = useAuth();
  const [form] = Form.useForm<UpdateProfileInput>();
  const [uploading, setUploading] = useState(false);

  // useWatch = "re-render when this form field changes", used for the live photo preview
  const avatar = Form.useWatch("avatar", form);
  const name = Form.useWatch("name", form);

  const save = useAction((values: UpdateProfileInput) => api.patch<PublicUser>("/api/auth/me", values), {
    success: "Profile updated",
    onSuccess: (updated) => {
      setUser(updated);  // header avatar/name update instantly
      router.refresh();  // server pages (e.g. your ad's seller card) reload too
    },
  });

  // Runs BEFORE uploading: reject wrong files early (same limits as the ad photos)
  const checkFile: UploadProps["beforeUpload"] = (file) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      message.error("Only JPG, PNG, WEBP or GIF images are allowed");
      return Upload.LIST_IGNORE;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      message.error("Image must be smaller than 5 MB");
      return Upload.LIST_IGNORE;
    }
    return true;
  };

  // Runs as the upload progresses
  const handleUpload: UploadProps<UploadResponse>["onChange"] = ({ file }) => {
    if (file.status === "uploading") setUploading(true);
    if (file.status === "done") {
      setUploading(false);
      form.setFieldValue("avatar", file.response?.data?.url ?? ""); // put the new URL in the form
    }
    if (file.status === "error") {
      setUploading(false);
      message.error(file.response?.error ?? "Upload failed");
    }
  };

  if (loading) return <Skeleton active avatar paragraph={{ rows: 4 }} />;
  if (!user) return null; // proxy.ts already sends logged-out visitors to /login

  return (
    <Form
      form={form}
      layout="vertical"
      size="large"
      requiredMark={false}
      initialValues={{ name: user.name, phone: user.phone ?? "", avatar: user.avatar ?? "" }}
      onFinish={save.run}
    >
      {/* Photo */}
      <div className="mb-6 flex items-center gap-4">
        <UserAvatar size={88} name={name || user.name} src={avatar || undefined} />
        <div className="flex flex-col items-start gap-1">
          <Upload
            action="/api/upload?purpose=avatar"
            accept={ALLOWED_IMAGE_TYPES.join(",")}
            showUploadList={false}
            beforeUpload={checkFile}
            onChange={handleUpload}
          >
            <Button icon={<CameraOutlined />} loading={uploading}>
              {avatar ? "Change photo" : "Upload photo"}
            </Button>
          </Upload>
          {avatar && (
            <Button type="link" danger className="px-0!" onClick={() => form.setFieldValue("avatar", "")}>
              Remove photo
            </Button>
          )}
        </div>
      </div>

      {/* Hidden field: holds the photo URL so it's sent with the form */}
      <Form.Item name="avatar" hidden>
        <Input />
      </Form.Item>

      <Form.Item name="name" label="Full name" rules={[{ required: true, min: 2, message: "Enter your name" }]}>
        <Input prefix={<UserOutlined />} autoComplete="name" />
      </Form.Item>

      {/* No `name` prop → not part of the form, so it's never sent */}
      <Form.Item label="Email" extra="Email can't be changed">
        <Input prefix={<MailOutlined />} value={user.email} disabled />
      </Form.Item>

      <Form.Item name="phone" label="Phone (shown to buyers)">
        <Input prefix={<PhoneOutlined />} autoComplete="tel" />
      </Form.Item>

      <Button type="primary" htmlType="submit" loading={save.pending} disabled={uploading}>
        Save changes
      </Button>
    </Form>
  );
}
