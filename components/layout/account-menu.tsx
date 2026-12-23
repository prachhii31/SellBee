"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDismissOnPageScroll } from "@/hooks/use-dismiss-on-page-scroll";
import { useInstall } from "./app-install";
import { Dropdown } from "antd";
import {
  ProfileOutlined, ShoppingCartOutlined, CreditCardOutlined, GiftOutlined,
  CrownOutlined, QuestionCircleOutlined,
  SettingOutlined, GlobalOutlined, DownloadOutlined, LogoutOutlined,
} from "@ant-design/icons";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useAuth } from "@/features/auth/hooks/use-auth";
import type { PublicUser } from "@/features/auth/auth.types";

const links = [
  [ProfileOutlined, "/my-ads", "My ads", "मेरे विज्ञापन"],
  [GiftOutlined, "/account?tab=packages", "Buy business packages", "बिज़नेस पैकेज खरीदें"],
  [ShoppingCartOutlined, "/account?tab=cart", "View cart", "कार्ट देखें"],
  [CreditCardOutlined, "/account?tab=billing", "Bought packages & billing", "खरीदे गए पैकेज और बिल"],
  [CrownOutlined, "/account?tab=buyer", "Become an Elite Buyer", "एलीट खरीदार बनें"],
  [CrownOutlined, "/account?tab=seller", "Become an Elite Seller", "एलीट विक्रेता बनें"],
  [QuestionCircleOutlined, "/help", "Help", "सहायता"],
  [SettingOutlined, "/profile#settings", "Settings", "सेटिंग्स"],
] as const;


export function AccountMenu({ user }: { user: PublicUser }) {
  const { logout } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const install = useInstall();
  const [hindi, setHindi] = useState(false);
  const key = "beezo-menu-" + user.id;

  useDismissOnPageScroll(open, setOpen);

  const row = "flex w-full cursor-pointer items-center gap-3.5 px-4 py-2.5 text-left text-base leading-tight font-normal text-black! hover:bg-brand-light focus-visible:bg-brand-light";
  const elite = " bg-linear-to-r from-[#dbe8fb] to-white to-60%";
  const item = ([Icon, href, en, hi]: (typeof links)[number]) => (
    <Link key={href} prefetch={false} href={href} onClick={() => setOpen(false)} className={row + (Icon === CrownOutlined ? elite : "")}>
      <Icon />{hindi ? hi : en}
      {href.endsWith("seller") && <span className="ml-auto shrink-0 rounded bg-red-700 px-3 py-0.5 text-xs font-bold text-white">New</span>}
    </Link>
  );
  return (
    <Dropdown destroyOnHidden trigger={["click"]} placement="bottomRight" open={open}
      onOpenChange={(value) => {
        if (value) setHindi(localStorage.getItem(key) === "hi");
        setOpen(value);
      }}
      popupRender={() => (
        <nav aria-label="Account" lang={hindi ? "hi" : "en"}
          className="max-h-[min(78dvh,720px)] w-[min(290px,92vw)] overflow-y-auto overscroll-contain rounded-3xl border border-line bg-white text-base text-blue-950 shadow-xl [&_.anticon]:text-lg [&_.anticon]:text-brand-dark">
          <div className="flex items-center gap-4 px-4 pt-4 pb-3">
            <UserAvatar name={user.name} src={user.avatar} size={52} />
            <strong className="min-w-0 truncate text-lg">{user.name}</strong>
          </div>
          <div className="px-4 pb-3">
            <Link prefetch={false} href="/profile" onClick={() => setOpen(false)}
              className="block rounded-full bg-brand-dark py-2 text-center text-base font-bold text-white! hover:bg-blue-900">
              {hindi ? "प्रोफ़ाइल देखें और बदलें" : "View and edit profile"}
            </Link>
          </div>
          <div className="border-t border-line">{links.slice(0, 4).map(item)}</div>
          {/* Elite rows: blue fade on the left, a short divider between them */}
          <div>
            {item(links[4])}
            <hr className="mx-4 border-line" />
            {item(links[5])}
          </div>
          <div className="border-t border-line">{links.slice(6).map(item)}</div>
          <label className={row}><GlobalOutlined />{hindi ? "मेन्यू की भाषा" : "Menu language"}
            <select className="ml-auto" value={hindi ? "hi" : "en"} onChange={e => {
              localStorage.setItem(key, e.target.value);
              setHindi(e.target.value === "hi");
            }}>
              <option value="en">English</option><option value="hi">हिन्दी</option>
            </select>
          </label>
          <button className={row} onClick={() => { setOpen(false); install(); }}><DownloadOutlined />{hindi ? "SellBee इंस्टॉल करें" : "Install SellBee"}</button>
          <button className={row} onClick={async () => {
            await logout();
            router.replace("/");
            router.refresh();
          }}><LogoutOutlined />{hindi ? "लॉग आउट" : "Logout"}</button>
        </nav>
      )}>
      <button type="button" aria-label="Account menu" aria-expanded={open} className="cursor-pointer">
        <UserAvatar size={44} name={user.name} src={user.avatar} />
      </button>
    </Dropdown>
  );
}
