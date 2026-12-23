import Link from "next/link";
import { BeezoLogo } from "@/components/layout/beezo-logo";
import styles from "./auth.module.css";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 items-center justify-center bg-linear-to-br from-blue-100 via-blue-50 to-white px-3 max-[300px]:px-1 py-6 md:py-12">
      <div className={styles.card}>
        <aside className={styles.welcome + " market-band"}>
          <div className="rounded-full bg-white px-6 py-3 shadow-sm">
            <BeezoLogo />
          </div>
          <div className="hidden md:block">
            <p className="text-4xl font-semibold tracking-tight">Welcome back!</p>
            <p className="mx-auto mt-3 max-w-60 text-sm leading-relaxed">
              Find local deals, save your favourites and manage your listings.
            </p>
            <Link href="/search" className="mt-9 inline-block rounded-full border border-white/70 px-10 py-3 text-sm font-medium hover:bg-white/15">
              Browse listings
            </Link>
          </div>
          <div className="hidden gap-5 text-sm md:flex">
            <Link href="/" className="hover:underline">Home</Link>
            <Link href="/help" className="hover:underline">Help</Link>
          </div>
        </aside>
        <div className={styles.panel}>{children}</div>
      </div>
    </main>
  );
}
