import type { Metadata } from "next";
import { LoginPanel } from "@/features/auth/components/login-panel";

export const metadata: Metadata = { title: "User Login" };

export default function LoginPage() {
  return <LoginPanel />;
}
