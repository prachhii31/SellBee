import Link from "next/link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { adFiltersSchema } from "@/features/ads/ads.schema";
import { getCurrentUser } from "@/features/auth/auth.service";
import { User } from "@/features/auth/user.model";

function normalize(input: unknown) {
  const filters = adFiltersSchema.parse(input);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (key === "page" || value == null || value === "") continue;
    for (const entry of Array.isArray(value) ? value : [value]) params.append(key, String(entry));
  }
  params.sort();
  return params.toString();
}

async function toggle(form: FormData) {
  "use server";
  const raw = String(form.get("query"));
  const params = new URLSearchParams(raw);
  const input = Object.fromEntries([...new Set(params.keys())].map(key => {
    const values = params.getAll(key);
    return [key, values.length === 1 ? values[0] : values];
  }));
  const query = normalize(input);
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=" + encodeURIComponent("/search?" + query));
  if (form.has("remove")) {
    await User.updateOne({ _id: user.id }, { $pull: { savedSearches: query } });
  } else if (query.length <= 4000) {
    await User.updateOne({ _id: user.id }, { $addToSet: { savedSearches: query } });
  }
  revalidatePath("/wishlist");
  revalidatePath("/search");
}

export async function SavedSearches({ filters }: { filters?: unknown }) {
  const user = await getCurrentUser();
  const account = user && await User.findById(user.id).select("savedSearches").lean();
  const saved = account?.savedSearches ?? [];
  if (filters) {
    const query = normalize(filters);
    if (query.length > 4000) return null;
    const exists = saved.includes(query);
    return (
      <form action={toggle} className="mb-4 flex flex-wrap items-center gap-3 text-sm">
        <input type="hidden" name="query" value={query} />
        {exists && <input type="hidden" name="remove" value="1" />}
        <button className="cursor-pointer rounded-full border border-brand px-4 py-2 font-semibold text-brand-dark hover:bg-brand-light">
          {exists ? "Remove saved search" : "Save search"}
        </button>
        {!!saved.length && <Link href="/wishlist" className="underline">Saved searches ({saved.length})</Link>}
      </form>
    );
  }
  return (
    <section className="mb-6 rounded-3xl border border-blue-200 bg-brand-light p-5">
      <h2 className="mb-2 font-sans text-lg font-semibold">Saved searches</h2>
      {!saved.length && <Link className="text-sm underline" href="/search">Browse ads and save a search to revisit it here.</Link>}
      {saved.map(query => {
        const params = new URLSearchParams(query);
        const label = [...params].filter(([k, v]) => k !== "sort" || v !== "newest")
          .map(([k, v]) => ["q", "category", "city", "state"].includes(k) ? v : k + ": " + v).join(" · ");
        return (
          <form key={query} action={toggle} className="flex items-center justify-between gap-4 border-t border-line py-3">
            <input type="hidden" name="query" value={query} />
            <Link className="min-w-0 break-words font-medium hover:underline" href={"/search?" + query}>{label || "All ads"}</Link>
            <button className="cursor-pointer text-sm text-brand-dark underline" name="remove">Remove</button>
          </form>
        );
      })}
    </section>
  );
}
