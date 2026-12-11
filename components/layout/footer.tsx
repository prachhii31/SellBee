import Link from "next/link";
import { APP_NAME } from "@/config/constants";

export function Footer() {
  return (
    <footer className="mt-auto bg-ink text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-3">
        <div>
          <p className="text-lg font-bold text-accent">🐝 {APP_NAME}</p>
          <p className="mt-2 text-sm">Buy and sell anything near you.</p>
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <Link href="/search">Browse ads</Link>
          <Link href="/post">Post an ad</Link>
          <Link href="/my-ads">My ads</Link>
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/login">Login</Link>
          <Link href="/register">Create account</Link>
        </div>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-xs">
        © {APP_NAME}. All rights reserved.
      </p>
    </footer>
  );
}
