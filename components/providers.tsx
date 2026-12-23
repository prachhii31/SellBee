"use client";

import type { ReactNode } from "react";
import { App, ConfigProvider } from "antd";
import { InstallProvider } from "./layout/app-install";
import { theme } from "@/config/theme";
import { AuthProvider } from "@/features/auth/hooks/use-auth";
import { WishlistProvider } from "@/features/wishlist/hooks/use-wishlist";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: theme.primary,
          colorPrimaryHover: theme.primaryHover,
          colorLink: theme.linkText,
          colorLinkHover: theme.primaryHover,
          colorSuccess: theme.success,
          colorError: theme.danger,
          colorText: theme.ink,
          colorTextSecondary: theme.textMuted,
          colorBorder: theme.border,
          colorBgLayout: theme.bg,
          colorBgContainer: theme.surface,
          colorBgElevated: theme.surface,
          colorSplit: theme.border,
          borderRadius: 14,
          borderRadiusLG: 22,
          boxShadow: "none",
          boxShadowSecondary: "0 12px 32px -12px rgba(0,0,0,.18)",
          fontFamily: "var(--font-geist-sans), sans-serif",
          fontSize: 14,
          fontWeightStrong: 700,
        },
        components: {
          Button: { borderRadius: 999, borderRadiusLG: 999, borderRadiusSM: 999, colorPrimary: theme.linkText, primaryColor: "#ffffff", fontWeight: 700, primaryShadow: "none", defaultShadow: "none" },
          Card: { colorBgContainer: theme.surface, borderRadiusLG: 26, headerFontSize: 18 },
          Typography: { fontFamilyCode: "inherit" },
        },
      }}
    >
      <App className="flex flex-1 flex-col text-base font-normal">
        <AuthProvider>
          <InstallProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </InstallProvider>
        </AuthProvider>
      </App>
    </ConfigProvider>
  );
}
