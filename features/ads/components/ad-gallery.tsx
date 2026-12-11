"use client";

import { useState } from "react";
import { Image } from "antd";

export function AdGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return <div className="flex h-96 items-center justify-center rounded-lg bg-gray-200 text-gray-500">No photos</div>;
  }

  return (
    <Image.PreviewGroup
      items={images}
      preview={{ current: active, onChange: (current) => setActive(current) }}
    >
      <div className="overflow-hidden rounded-lg bg-black">
        <Image
          src={images[active]}
          alt={title}
          width="100%"
          height={420}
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
              className={`h-16 w-20 shrink-0 overflow-hidden rounded border-2 ${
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
