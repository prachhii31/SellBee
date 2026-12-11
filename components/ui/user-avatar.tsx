"use client";

import { Avatar, type AvatarProps } from "antd";
import { theme } from "@/config/theme";

/** User photo, or the first letter of their name on the brand color. */
export function UserAvatar({ name, src, ...props }: Omit<AvatarProps, "children"> & { name: string; src?: string }) {
  return (
    <Avatar src={src} style={{ background: theme.primary, color: theme.ink, flexShrink: 0 }} {...props}>
      {name[0]?.toUpperCase()}
    </Avatar>
  );
}
