"use client";

import { useSyncExternalStore } from "react";
import { QRCode } from "antd";
import {
  AppleFilled, GoogleOutlined, FacebookFilled,
  InstagramOutlined,
  YoutubeFilled,
  XOutlined,
  WhatsAppOutlined,
  LinkedinFilled,
} from "@ant-design/icons";

const SOCIAL_LINKS = [
  {
    name: "Facebook",
    icon: FacebookFilled,
    href: process.env.NEXT_PUBLIC_FACEBOOK_URL,
    color: "#1877F2",
  },
  {
    name: "Instagram",
    icon: InstagramOutlined,
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL,
    color: "#E4405F",
  },
  {
    name: "YouTube",
    icon: YoutubeFilled,
    href: process.env.NEXT_PUBLIC_YOUTUBE_URL,
    color: "#FF0000",
  },
  {
    name: "X",
    icon: XOutlined,
    href: process.env.NEXT_PUBLIC_X_URL,
    color: "#000000",
  },
  {
    name: "WhatsApp",
    icon: WhatsAppOutlined,
    href: process.env.NEXT_PUBLIC_WHATSAPP_URL,
    color: "#25D366",
  },
  {
    name: "LinkedIn",
    icon: LinkedinFilled,
    href: process.env.NEXT_PUBLIC_LINKEDIN_URL,
    color: "#0A66C2",
  },
];

const profiles = SOCIAL_LINKS.filter(link => link.href);
const subscribe = () => () => {};
const origin = () => window.location.origin;

export function FooterSocial() {
  const site = useSyncExternalStore(subscribe, origin, () => "");
  const googlePlay = process.env.NEXT_PUBLIC_GOOGLE_PLAY_URL;
  const appStore = process.env.NEXT_PUBLIC_APP_STORE_URL;
  const download = process.env.NEXT_PUBLIC_DOWNLOAD_URL || googlePlay || appStore;
  const url = process.env.NEXT_PUBLIC_SITE_URL || site;
  const encoded = encodeURIComponent(url);
  const share = [
    { name: "Facebook", icon: FacebookFilled, color: "#1877F2", href: "https://www.facebook.com/sharer/sharer.php?u=" + encoded },
    { name: "WhatsApp", icon: WhatsAppOutlined, color: "#128c46", href: "https://wa.me/?text=" + encoded },
    { name: "X", icon: XOutlined, color: "#111", href: "https://x.com/intent/post?url=" + encoded },
    { name: "LinkedIn", icon: LinkedinFilled, color: "#0A66C2", href: "https://www.linkedin.com/sharing/share-offsite/?url=" + encoded },
  ];
  const qr = download || (url && !/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(url) ? url : "");
  return (
    <div className="flex flex-col items-start gap-3">
      <h2 className="font-sans text-sm font-bold uppercase tracking-wide">
        {profiles.length ? "Follow us" : "Share SellBee"}
      </h2>
      <div className="flex flex-wrap gap-2">
        {(profiles.length ? profiles : share).map(({ name, icon: Icon, href, color }) => (
          <a key={name} href={profiles.length || url ? href : undefined} target="_blank" rel="noopener noreferrer"
            aria-label={profiles.length ? name : "Share on " + name} className="transition-transform hover:scale-110">
            <Icon style={{ fontSize: 26, color }} />
          </a>
        ))}
      </div>
      {googlePlay && (
        <a href={googlePlay} className="flex w-40 items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-white">
          <GoogleOutlined className="text-xl" /> Google Play
        </a>
      )}
      {appStore && (
        <a href={appStore} className="flex w-40 items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-white">
          <AppleFilled className="text-xl" /> App Store
        </a>
      )}
      {qr && (
        <a href={qr} className="flex items-center gap-2 rounded-lg border border-line bg-white p-2 text-xs font-semibold">
          <QRCode value={qr} type="svg" size={88} bordered={false} bgColor="#ffffff" />
          {download ? "Download the SellBee app" : "Open SellBee on your phone"}
        </a>
      )}
    </div>
  );
}
