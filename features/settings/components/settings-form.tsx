"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { App, Button, Card, Form, Input, InputNumber, Select, Switch } from "antd";
import { api } from "@/lib/api";
import { MAX_AD_IMAGES_CEILING, type SiteSettings } from "../settings.types";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const { message } = App.useApp();
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const save = async (values: SiteSettings) => {
    setSaving(true);
    try {
      await api.patch("/api/admin/settings", values);
      message.success("Settings saved");
      router.refresh(); // re-render server parts (announcement bar, maintenance banner)
    } catch (e) {
      message.error((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Form layout="vertical" initialValues={initial} onFinish={save} className="flex flex-col gap-4">
      <Card title="General" size="small">
        <Form.Item name="siteName" label="Site name" rules={[{ required: true, message: "Site name is required" }]}>
          <Input maxLength={60} />
        </Form.Item>
        <div className="grid gap-x-4 md:grid-cols-2">
          <Form.Item name="contactEmail" label="Contact email">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="contactPhone" label="Contact phone">
            <Input maxLength={20} />
          </Form.Item>
        </div>
        <Form.Item
          name="announcement"
          label="Announcement bar"
          extra="Shown at the top of every page. Leave empty to hide."
        >
          <Input maxLength={200} showCount />
        </Form.Item>
      </Card>

      <Card title="Maintenance" size="small">
        <Form.Item
          name="maintenanceMode"
          label="Maintenance mode"
          valuePropName="checked"
          extra="When on, visitors see the message below. Admins can still use the site."
        >
          <Switch />
        </Form.Item>
        <Form.Item name="maintenanceMessage" label="Maintenance message">
          <Input.TextArea rows={2} maxLength={300} showCount />
        </Form.Item>
      </Card>

      <Card title="Ads" size="small">
        <div className="grid gap-x-4 md:grid-cols-3">
          <Form.Item name="adExpiryDays" label="Ad expiry (days)">
            <InputNumber min={1} max={365} className="w-full!" />
          </Form.Item>
          <Form.Item name="maxAdImages" label="Max photos per ad">
            <InputNumber min={1} max={MAX_AD_IMAGES_CEILING} className="w-full!" />
          </Form.Item>
          <Form.Item name="maxAdsPerDay" label="Max new ads per user per day">
            <InputNumber min={1} max={1000} className="w-full!" />
          </Form.Item>
        </div>
        <Form.Item
          name="requireAdApproval"
          label="New ads need admin approval"
          valuePropName="checked"
          extra="Takes effect once the Ad moderation module is added."
        >
          <Switch />
        </Form.Item>
      </Card>

      <Card title="Spam filter" size="small">
        <Form.Item
          name="bannedWords"
          label="Banned words"
          extra="Type a word and press Enter. Ads containing these are blocked (Fraud & spam module)."
        >
          <Select mode="tags" tokenSeparators={[","]} open={false} placeholder="e.g. advance payment, lottery" />
        </Form.Item>
      </Card>

      <Card title="Monetization" size="small">
        <Form.Item name="premiumPrice" label="Premium plan price">
          <InputNumber min={1} max={100000} prefix="₹" className="w-full! md:w-48!" />
        </Form.Item>
      </Card>

      <div>
        <Button type="primary" htmlType="submit" size="large" loading={saving}>
          Save settings
        </Button>
      </div>
    </Form>
  );
}
