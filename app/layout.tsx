import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { Providers } from "@/components/providers";
import { APP_NAME } from "@/config/constants";
import "./globals.css";

// Body text: clean sans. Headings: editorial serif (see h1–h3 in globals.css).
const geistSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const serifDisplay = Newsreader({
  variable: "--font-serif-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: `${APP_NAME} – Buy & sell anything near you`, template: `%s | ${APP_NAME}` },
  description: "Post free ads and find great deals on cars, mobiles, property, furniture and more.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${serifDisplay.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-page text-ink">
        <AntdRegistry layer>
          <Providers>{children}</Providers>
        </AntdRegistry>
      </body>
    </html>
  );
}
