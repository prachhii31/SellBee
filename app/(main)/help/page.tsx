import Link from "next/link";
import { PageContainer } from "@/components/ui/page-container";

export const metadata = { title: "Help" };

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
      </div>
    </PageContainer>
  );
}