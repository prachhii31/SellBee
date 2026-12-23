import { AppBanner } from "./app-banner";
import Link from "next/link";
import { APP_NAME } from "@/config/constants";
import { FooterSocial } from "./footer-social";

function cityLinks(cities: string[]) {
  return cities.map(label => ({ label, href: "/search?city=" + encodeURIComponent(label) }));
}

const columns = [
  { title: "Popular locations", links: cityLinks(["Kolkata", "Mumbai", "Chennai", "Pune"]) },
  { title: "Trending locations", links: cityLinks(["Bhubaneswar", "Hyderabad", "Chandigarh", "Nashik"]) },
  {
    title: "About SellBee",
    links: [
      { href: "/help#about", label: "About us" },
      { href: "/help#buying", label: "How to buy" },
      { href: "/help#selling", label: "How to sell" },
    ],
  },
  {
    title: "Marketplace",
    links: [
      { href: "/search", label: "Browse ads" },
      { href: "/post", label: "Post an ad" },
      { href: "/my-ads", label: "My ads" },
      { href: "/wishlist", label: "Wishlist" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface text-ink">
      <AppBanner />
      <div className="mx-auto grid w-[92%] max-w-[1640px] md:w-[86%] grid-cols-2 max-[300px]:grid-cols-1 gap-x-4 gap-y-7 px-4 py-9 sm:grid-cols-3 lg:grid-cols-5">
        {columns.map(({ title, links }) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-3 font-sans text-sm font-bold uppercase tracking-wide text-brand-dark">{title}</h2>
            <ul className="space-y-1.5 text-sm text-neutral-600">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className="hover:text-ink hover:underline">{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="col-span-2 max-[300px]:col-span-1 lg:col-span-1"><FooterSocial /></div>
      </div>

      <div className="bg-[#092452] text-white [&_*]:text-white!">
        <div className="mx-auto w-[92%] max-w-[1640px] md:w-[86%] px-4">
          <div className="flex justify-center py-6 text-center">
            <Link href="/" className="w-fit">
              <span className="block text-2xl font-medium uppercase tracking-[0.26em] max-[250px]:text-lg max-[250px]:tracking-normal">{APP_NAME}</span>
              <span className="mt-1 block text-xs">Buy. Sell. Love.</span>
            </Link>
          </div>
          <div className="flex flex-wrap justify-between gap-4 border-t border-white/25 py-5 text-xs">
            <nav aria-label="Quick links" className="flex flex-wrap gap-4">
              <Link href="/help" className="hover:underline">Help</Link>
              <Link href="/login" className="hover:underline">Login</Link>
              <Link href="/register" className="hover:underline">Create account</Link>
            </nav>
            <p>&copy; {APP_NAME}. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
