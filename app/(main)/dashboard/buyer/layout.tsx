import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getCurrentUser } from "@/features/auth/auth.service";

export default async function BuyerLayout({ children }: LayoutProps<"/dashboard/buyer">) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/buyer");
  return <DashboardShell variant="buyer" name={user.name}>{children}</DashboardShell>;
}
