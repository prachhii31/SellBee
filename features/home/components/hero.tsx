"use client";

import Image from "next/image";
import { ArrowRightOutlined, SafetyCertificateFilled, TeamOutlined, ThunderboltFilled } from "@ant-design/icons";
import { LinkButton } from "@/components/ui/link-button";

const BADGES = [
  { icon: <SafetyCertificateFilled />, text: ["Safe & Secure", "Transactions"] },
  { icon: <ThunderboltFilled />, text: ["Fast & Easy", "Listings"] },
  { icon: <TeamOutlined />, text: ["Trusted by", "Thousands"] },
];

export function Hero() {
  return (
    <section className="overflow-hidden bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 pt-10 pb-20 md:grid-cols-2">
        {/* Left: text */}
        <div>
          <h1 className="text-5xl leading-tight font-extrabold tracking-tight text-ink sm:text-6xl">
            Buy. <span className="text-brand">Sell.</span> Repeat.
          </h1>
          <p className="mt-4 max-w-md text-xl text-ink/80">Your one-stop marketplace for anything you need!</p>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-4">
            {BADGES.map((b) => (
              <li key={b.text[0]} className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-light text-xl text-brand-hover">
                  {b.icon}
                </span>
                <span className="text-sm leading-tight font-medium">
                  {b.text[0]}
                  <br />
                  {b.text[1]}
                </span>
              </li>
            ))}
          </ul>

          <LinkButton href="/search" type="primary" size="large" shape="round" className="mt-8 px-6!">
            Browse Categories <ArrowRightOutlined />
          </LinkButton>
        </div>

        {/* Right: mascot on a soft yellow blob */}
        <div className="relative flex justify-center">
          <div className="absolute top-1/2 left-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-light sm:h-[26rem] sm:w-[26rem]" />
          <Image
            src="/hero-bee.png"
            alt="SellBee mascot"
            width={440}
            height={440}
            priority
            className="relative h-auto w-72 sm:w-[26rem]"
          />
        </div>
      </div>
    </section>
  );
}