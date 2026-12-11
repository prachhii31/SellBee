import Link from "next/link";
import { APP_NAME } from "@/config/constants";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-12">
      <Link href="/" className="text-3xl font-extrabold text-ink">
        🐝 {APP_NAME}
      </Link>
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow">{children}</div>
    </main>
  );
}
