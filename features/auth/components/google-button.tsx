"use client";

import { Button } from "antd";
import { GoogleOutlined } from "@ant-design/icons";

/**
 * A plain link (not fetch): the browser must really leave our site for Google's page.
 * `next` = where to land after signing in.
 */
export function GoogleButton({ next = "/" }: { next?: string }) {
  return (
    <Button block size="large" icon={<GoogleOutlined />} href={`/api/auth/google?next=${encodeURIComponent(next)}`}>
      Continue with Google
    </Button>
  );
}
