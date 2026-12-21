import Link from "next/link";
import { APP_NAME } from "@/config/constants";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-12">
      <Link href="/" className="text-3xl font-light tracking-[0.3em] text-ink uppercase">
        {APP_NAME}
      </Link>
      <div className="w-full max-w-md rounded-md border border-line bg-surface p-8">{children}</div>
    </main>
  );
}
