import type { Metadata } from "next";
import { LoginPanel } from "@/features/auth/components/login-panel";

export const metadata: Metadata = { title: "Admin Login" };

export default function LoginPage() {
  return <LoginPanel admin />;
}
