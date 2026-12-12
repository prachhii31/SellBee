"use client";

import type { ReactNode } from "react";
import { App, ConfigProvider } from "antd";
import { theme } from "@/config/theme";
import { AuthProvider } from "@/features/auth/hooks/use-auth";
import { WishlistProvider } from "@/features/wishlist/hooks/use-wishlist";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: theme.primary,
          colorLink: theme.linkText,
          colorLinkHover: theme.primaryHover,
          colorSuccess: theme.success,
          colorError: theme.danger,
          colorText: theme.ink,
          colorTextSecondary: theme.textMuted,
          colorBorder: theme.border,
          colorBgLayout: theme.bg,
          borderRadius: 10,
          fontFamily: "var(--font-geist-sans), sans-serif",
        },
          components: {
          Button: { primaryColor: theme.ink, fontWeight: 600 },
        },
      }}
    >
      <App className="flex flex-1 flex-col">
        <AuthProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </AuthProvider>
      </App>
    </ConfigProvider>
  );
}
