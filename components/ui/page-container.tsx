import type { ReactNode } from "react";

export function PageContainer({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-[92%] max-w-[1640px] py-7 md:py-11 2xl:w-[86%] ${className}`}>{children}</div>;
}
