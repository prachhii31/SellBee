"use client";

import { Button, Tooltip } from "antd";
import { HeartFilled, HeartOutlined } from "@ant-design/icons";
import { useWishlist } from "../hooks/use-wishlist";

export function WishlistButton({ adId, size = "middle" }: { adId: string; size?: "small" | "middle" | "large" }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(adId);

  return (
    <Tooltip title={saved ? "Remove from wishlist" : "Save to wishlist"}>
      <Button
        shape="circle"
        size={size}
        aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
        icon={saved ? <HeartFilled style={{ color: "#e11d48" }} /> : <HeartOutlined />}
        onClick={(e) => {
          e.preventDefault(); // the button sits inside a card link
          e.stopPropagation();
          void toggle(adId);
        }}
      />
    </Tooltip>
  );
}
