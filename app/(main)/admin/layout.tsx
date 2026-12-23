import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { getCurrentUser } from "@/features/auth/auth.service";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await getCurrentUser();
  if (user?.role !== "admin") redirect("/admin-login");
  return <DashboardShell name={user.name}>{children}</DashboardShell>;
}