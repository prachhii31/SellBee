import Link from "next/link";
import { PageContainer } from "@/components/ui/page-container";
import { DEFAULT_CATEGORIES } from "@/config/constants";

export const metadata = { title: "Help and sitemap" };

export default function HelpPage() {
  return (
    <PageContainer className="max-w-4xl!">
      <h1 className="mb-6 text-4xl">SellBee help</h1>
      <div className="space-y-7 leading-relaxed">
        <section id="about" className="scroll-mt-48">
          <h2 className="mb-2 text-2xl">About SellBee</h2>
          <p>SellBee connects local buyers and sellers across India. Find a used bike, look for a home or list something you no longer need.</p>
        </section>
        <section id="buying" className="scroll-mt-48">
          <h2 className="mb-2 text-2xl">How to buy</h2>
          <p><Link className="underline" href="/search">Browse ads</Link>, choose your city and category, then apply a budget or other filters.
            Open an ad to see the photos, specifications and seller details. Use the heart to save it to your wishlist.</p>
        </section>
        <section id="selling" className="scroll-mt-48">
          <h2 className="mb-2 text-2xl">How to sell</h2>
          <p>Sign in and choose <Link href="/post" className="underline">Post an ad</Link>. Pick a subcategory, describe the item,
            set a price and add your location and photos. Use <Link href="/my-ads" className="underline">My ads</Link> to edit a listing or mark it sold.</p>
        </section>
        <section id="sitemap" className="scroll-mt-48">
          <h2 className="mb-3 text-2xl">Sitemap</h2>
          <nav aria-label="Sitemap" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Link className="underline" href="/">Home</Link>
            <Link className="underline" href="/search">All ads</Link>
            <Link className="underline" href="/profile">My profile</Link>
            {DEFAULT_CATEGORIES.map(c => (
              <Link key={c.slug} className="hover:underline" prefetch={false} href={"/search?category=" + c.slug}>{c.name}</Link>
            ))}
          </nav>
        </section>
      </div>
    </PageContainer>
  );
}