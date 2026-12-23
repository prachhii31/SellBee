import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/features/auth/auth.service";
import { User } from "@/features/auth/user.model";
import { listAdsBySeller } from "@/features/ads/ads.service";
import { Payment } from "@/features/payments/payment.model";
import { PackageShop } from "@/features/payments/components/package-shop";
import { BOOST_PLANS, type BoostPlanId } from "@/config/constants";
import { formatPrice } from "@/lib/utils";

async function interest(data: FormData) {
  "use server";
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const role = data.get("role");
  if (role !== "buyer" && role !== "seller") return;
  await User.updateOne({ _id: user.id }, data.has("leave")
    ? { $pull: { eliteInterest: role } }
    : { $addToSet: { eliteInterest: role } });
  revalidatePath("/account");
}

const titles = {
  packages: "Business packages", cart: "Your cart", billing: "Bought packages & billing",
  buyer: "Elite Buyer", seller: "Elite Seller",
};

export default async function Account({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { tab } = await searchParams;
  if (typeof tab !== "string" || !Object.hasOwn(titles, tab)) redirect("/account?tab=packages");
  let content;
  if (tab === "billing") {
    const payments = await Payment.find({ user: user.id, status: "paid" }).sort({ updatedAt: -1 }).lean();
    content = payments.length ? payments.map(p => (
      <div key={p.orderId} className="border-b border-line py-4">
        <strong>{BOOST_PLANS[p.plan as BoostPlanId]?.label ?? p.plan} · {formatPrice(p.amount / 100)}</strong>
        <p className="text-sm text-muted">Paid {p.updatedAt.toLocaleDateString("en-IN")} · {p.paymentId || p.orderId}</p>
        <Link className="text-brand-dark underline" href={"/ads/" + p.ad}>View listing</Link>
      </div>
    )) : <p>No paid packages yet.</p>;
  } else if (tab === "buyer" || tab === "seller") {
    const joined = await User.exists({ _id: user.id, eliteInterest: tab });
    content = (
      <form action={interest} key={tab}>
        <p>{joined ? "You’re on the waitlist." : "Membership is coming soon. Join the waitlist for free."}</p>
        <input type="hidden" name="role" value={tab} />
        {joined && <input type="hidden" name="leave" value="1" />}
        <button className="mt-5 cursor-pointer rounded-lg bg-brand-dark px-5 py-3 text-white">{joined ? "Leave waitlist" : "Join waitlist"}</button>
      </form>
    );
  } else {
    const ads = await listAdsBySeller(user.id, { activeOnly: true });
    content = <PackageShop key={tab} cart={tab === "cart"} userId={user.id} ads={ads.map(a => ({ id: a._id, title: a.title }))} />;
  }
  return (
    <section className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-6 font-sans text-3xl font-bold">{titles[tab as keyof typeof titles]}</h1>
      {content}
    </section>
  );
}
