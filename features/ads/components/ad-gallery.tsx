"use client";

import { useState } from "react";
import { Image } from "antd";

export function AdGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return <div className="flex h-96 items-center justify-center rounded-[26px] bg-blue-50 text-gray-500">No photos</div>;
  }

  return (
    <Image.PreviewGroup
      items={images}
      preview={{ current: active, onChange: (current) => setActive(current) }}
    >
      <div className="overflow-hidden rounded-[26px] border border-line bg-white shadow-sm">
        <Image
          src={images[active]}
          alt={title}
          width="100%"
          height="clamp(230px, 68vw, 420px)"
          style={{ objectFit: "contain" }}
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(i)}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded-2xl border-2 ${
                i === active ? "border-brand" : "border-transparent"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`${title} photo ${i + 1}`} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </Image.PreviewGroup>
  );
}
