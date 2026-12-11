"use client";

import { Button, type ButtonProps } from "antd";
import { useRouter } from "next/navigation";

type Props = Omit<ButtonProps, "href"> & { href: string };

/**
 * An antd Button that navigates like next/link. It renders a real <a>, so
 * there's no invalid <a><button> nesting, and ctrl/cmd-click still opens a new tab.
 */
export function LinkButton({ href, onClick, ...props }: Props) {
  const router = useRouter();
  return (
    <Button
      {...props}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        router.push(href);
      }}
    />
  );
}
