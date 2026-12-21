"use client";

import { useState } from "react";
import { App, Button, Dropdown, Tooltip, type MenuProps } from "antd";
import { CopyOutlined, FacebookOutlined, ShareAltOutlined, WhatsAppOutlined } from "@ant-design/icons";

type ShareButtonProps = {
  path: string;                           // page to share, e.g. "/ads/123"
  title: string;                          // e.g. the ad title
  text?: string;                          // optional extra text, e.g. the price
  iconOnly?: boolean;                     // true = round icon button (like the ❤)
  size?: "small" | "middle" | "large";
};

// The options in the dropdown menu. `key` tells us which one was clicked.
const MENU_ITEMS: MenuProps["items"] = [
  { key: "copy", icon: <CopyOutlined />, label: "Copy link" },
  { key: "whatsapp", icon: <WhatsAppOutlined />, label: "WhatsApp" },
  { key: "facebook", icon: <FacebookOutlined />, label: "Facebook" },
];

export function ShareButton({ path, title, text, iconOnly = false, size = "middle" }: ShareButtonProps) {
  const { message } = App.useApp(); // same toast system as your other buttons
  const [open, setOpen] = useState(false);

  const getUrl = () => new URL(path, window.location.origin).toString();

  async function handleClick(e: React.MouseEvent) {
    e.preventDefault(); // don't open the ad if this sits inside a card link
    e.stopPropagation();

    // Phones: native share sheet
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: getUrl() });
        return;
      } catch (err) {
        if ((err as Error).name === "AbortError") return; // user closed it
      }
    }
    setOpen(true); // laptops (or if native share failed): show our menu
  }

  const handleMenuClick: MenuProps["onClick"] = async ({ key, domEvent }) => {
    domEvent.preventDefault();
    domEvent.stopPropagation();
    setOpen(false);
    const url = getUrl();

    if (key === "copy") {
      await navigator.clipboard.writeText(url);
      message.success("Link copied");
    }
    if (key === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, "_blank", "noopener,noreferrer");
    }
    if (key === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Tooltip title={iconOnly ? "Share" : undefined}>
      <Dropdown
        open={open}
        onOpenChange={(next) => !next && setOpen(false)} // closes on outside click; opening is done by handleClick
        trigger={["click"]}
        menu={{ items: MENU_ITEMS, onClick: handleMenuClick }}
      >
        <Button
          size={size}
          shape={iconOnly ? "circle" : "default"}
          icon={<ShareAltOutlined />}
          aria-label="Share"
          onClick={handleClick}
        >
          {iconOnly ? null : "Share"}
        </Button>
      </Dropdown>
    </Tooltip>
  );
}