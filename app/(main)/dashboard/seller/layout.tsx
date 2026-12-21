import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getCurrentUser } from "@/features/auth/auth.service";

export default async function SellerLayout({ children }: LayoutProps<"/dashboard/seller">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/seller");
  return <DashboardShell variant="seller" name={user.name}>{children}</DashboardShell>;
}