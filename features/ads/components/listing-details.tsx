import { specifications } from "@/config/category-fields";
import type { AdDTO } from "../ads.types";

export function ListingDetails({ ad }: { ad: AdDTO }) {
  const category = [ad.category?.parent?.name, ad.category?.name].filter(Boolean).join(" \u203a ");
  const specs = specifications(ad.category?.slug, ad.attributes);
  return (
    <div className="text-base leading-relaxed text-ink [overflow-wrap:anywhere]">
      <dl className="space-y-3">
        {category && (
          <div className="flex flex-wrap gap-x-2">
            <dt className="text-muted">Category:</dt>
            <dd>{category}</dd>
          </div>
        )}
        {ad.condition && (
          <div className="flex flex-wrap items-center gap-x-2">
            <dt className="text-muted">Condition:</dt>
            <dd className={`rounded-lg px-2 py-0.5 text-xs font-semibold uppercase ${
              ad.condition === "new" ? "bg-emerald-50 text-emerald-800" : "bg-brand-light text-brand-dark"
            }`}>{ad.condition}</dd>
          </div>
        )}
        {specs.map(({ key, label, text }) => (
          <div key={key} className="flex flex-wrap gap-x-2">
            <dt className="text-muted">{label}:</dt>
            <dd>{text}</dd>
          </div>
        ))}
      </dl>
      {ad.description && (
        <>
          <h3 className="mt-4 mb-2 font-semibold">Description</h3>
          <p className="whitespace-pre-line text-slate-700">{ad.description}</p>
        </>
      )}
    </div>
  );
}
