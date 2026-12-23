"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { QRCode } from "antd";
import { AndroidFilled, AppleFilled, DownloadOutlined, HeartOutlined, SearchOutlined } from "@ant-design/icons";
import { useInstall } from "./app-install";

const subscribe = () => () => {};
const platforms = [
  { id: "ios", icon: AppleFilled, url: process.env.NEXT_PUBLIC_APP_STORE_URL, store: "App Store", device: "iPhone" },
  { id: "android", icon: AndroidFilled, url: process.env.NEXT_PUBLIC_GOOGLE_PLAY_URL, store: "Google Play", device: "Android" },
] as const;

function Phone({ listing = false }: { listing?: boolean }) {
  return (
    <div className={`absolute h-80 w-44 -rotate-[14deg] rounded-[26px] border-[5px] border-neutral-900 bg-white p-3 shadow-xl ${listing ? "left-[42%] top-6" : "left-[10%] top-12"}`}>
      <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-black" />
      <div className="flex items-center justify-between font-bold text-brand-dark">SellBee <HeartOutlined /></div>
      <div className="mt-2 flex items-center gap-2 rounded-lg bg-brand-light p-2 text-[11px] text-brand-dark"><SearchOutlined /> Search nearby</div>
      {listing ? (
        <div className="mt-2 rounded-lg border border-line p-2">
          <Image src="/categories/cars.png" width={120} height={120} alt="" className="h-20 object-cover" />
          <p className="text-xs font-bold">₹ 4,50,000</p>
        </div>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {["bikes", "mobiles", "fashion", "furnitures"].map(name => (
            <Image key={name} src={"/categories/" + name + ".png"} alt="" width={66} height={66} className="rounded-lg bg-brand-light p-1" />
          ))}
        </div>
      )}
    </div>
  );
}

export function AppBanner() {
  const install = useInstall();
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => "");
  const base = process.env.NEXT_PUBLIC_SITE_URL || origin;
  const download = process.env.NEXT_PUBLIC_DOWNLOAD_URL;
  const qr = download || (base && !/^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:|\/|$)/i.test(base)
    ? base.replace(/\/$/, "") + "/#get-app" : "");
  const badge = "inline-flex cursor-pointer items-center gap-2 rounded-lg bg-black px-4 py-2 text-left text-white! transition hover:bg-blue-950";
  return (
    <section id="get-app" aria-labelledby="app-title" className="scroll-mt-48 border-b border-line bg-linear-to-r from-brand-light to-[#f2f6fc]">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-8 text-center md:flex-row md:text-left lg:py-0">
        <div aria-hidden="true" className="relative hidden h-64 w-[29%] shrink-0 overflow-hidden lg:block">
          <Phone /><Phone listing />
        </div>
        <div className="flex-1">
          <h2 id="app-title" className="font-sans text-2xl font-bold tracking-tight text-black uppercase">Try the SellBee app</h2>
          <p className="mt-3 max-w-sm text-base">Find deals nearby, post ads and chat with sellers from your phone.</p>
          <button onClick={() => install()} className="mt-4 inline-flex cursor-pointer items-center gap-2 font-semibold text-brand-dark hover:underline">
            <DownloadOutlined /> Install on this device
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 md:max-w-[45%] md:border-l md:border-brand/30 md:pl-6">
          <div>
            <p className="mb-3 text-xs font-bold tracking-wide uppercase">Get the app today</p>
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              {platforms.map(({ id, icon: Icon, url, device, store }) => {
                const content = <><Icon className="text-2xl" /><span className="text-base leading-tight font-semibold"><span className="block text-[11px] font-normal">{url ? "Download on" : "Install on"}</span>{url ? store : device}</span></>;
                return url || download
                  ? <a key={id} className={badge} href={url || download}>{content}</a>
                  : <button key={id} className={badge} onClick={() => install(id)}>{content}</button>;
              })}
            </div>
          </div>
          {qr && <a href={qr} className="hidden rounded-xl border border-line bg-white p-3 text-center md:block">
            <QRCode value={qr} type="svg" size={104} bordered={false} bgColor="#ffffff" />
            <span className="mt-1 block text-xs font-semibold">Scan to install</span>
          </a>}
        </div>
      </div>
    </section>
  );
}
