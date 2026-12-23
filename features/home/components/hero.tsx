"use client";

import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { Carousel } from "antd";
import { APP_NAME } from "@/config/constants";

/** One banner slide per category. Edit here to change text, picture or link.
 *  floor = empty space under the item in its picture (%), so the shadow sits right under it.
 *  wide = a flat item (like a car): use a wide box and trim the empty space above and below it. */
const SLIDES = [
  { line: "Get your affordable", thing: "Car", word: "from", note: "Verified sellers near you", image: "cars", slug: "cars", floor: 16, wide: true },
  { line: "Upgrade your", thing: "Phone", word: "on", note: "Great deals on every brand", image: "mobiles", slug: "mobiles", floor: 1 },
  { line: "Refresh your", thing: "Style", word: "with", note: "Clothes, shoes and more", image: "fashion", slug: "fashion", floor: 2 },
  { line: "Ride home your", thing: "Bike", word: "from", note: "Motorcycles and scooters", image: "bikes", slug: "bikes", floor: 7 },
  { line: "Play your new", thing: "Guitar", word: "from", note: "Musical instruments and more", image: "hobbies", slug: "hobbies-musical-instruments", floor: 3 },
];

/** Round badge with the app name running around it, slowly spinning. */
function NameBadge({ className }: { className: string }) {
  const id = useId();
  const name = APP_NAME.toUpperCase();
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className={"absolute motion-safe:animate-[spin_20s_linear_infinite] " + className}>
      <defs><path id={id} d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" /></defs>
      <circle cx="50" cy="50" r="50" fill="#1d4fd8" />
      <circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,255,255,.35)" />
      <text fill="white" fontSize="11" fontWeight="800" letterSpacing="2.5">
        <textPath href={"#" + id} textLength="230" lengthAdjust="spacing">{`${name} • ${name} • `}</textPath>
      </text>
    </svg>
  );
}

export function Hero() {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-4">
      <Carousel autoplay={{ dotDuration: true }} autoplaySpeed={5000} className="overflow-hidden rounded-2xl">
        {SLIDES.map((s) => (
          <div key={s.slug}>
            <Link href={`/search?category=${s.slug}`}
              className="relative flex h-60 items-center overflow-hidden bg-linear-to-r from-[#045787] via-[#2563eb] to-[#8ab6ff] px-6 sm:h-72 md:px-14">
              <NameBadge className="-top-14 left-[38%] size-28 opacity-90 md:size-32" />
              <NameBadge className="-bottom-12 -left-10 size-32 opacity-90 md:size-40" />

              <div className="relative z-10 max-w-[60%] text-white">
                <h1 className="font-sans text-[clamp(1.5rem,3.6vw,3rem)] leading-tight font-bold text-white">
                  {s.line}<br />{s.thing} {s.word} <span className="text-[#ffd54a]">{APP_NAME}</span>
                </h1>
                <p className="mt-2 text-sm text-white/85 md:text-base">{s.note}</p>
                <span className="mt-5 inline-block rounded-full bg-white px-5 py-2 text-sm font-bold text-brand-dark">
                  Explore {s.thing.toLowerCase()}s &rarr;
                </span>
              </div>

              {/* Product with a soft shadow under it */}
              <div className={"absolute top-6 right-2 bottom-3 md:right-12 " + ("wide" in s ? "top-auto! aspect-video w-[48%] md:top-6! md:w-auto md:max-w-[58%]" : "aspect-square max-w-[45%]")}>
                <div className="absolute inset-x-[15%] h-4 rounded-full bg-black/35 blur-md" style={{ bottom: s.floor + "%" }} />
                <Image src={`/categories/${s.image}.png`} alt="" fill priority={s.slug === "cars"}
                  sizes="(min-width: 768px) 480px, 60vw" className={("wide" in s ? "object-cover" : "object-contain") + " drop-shadow-[0_16px_14px_rgba(0,0,0,.3)]"} />
              </div>
            </Link>
          </div>
        ))}
      </Carousel>
    </section>
  );
}
