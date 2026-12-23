import type { Metadata } from "next";
import { Card } from "antd";
import { PageContainer } from "@/components/ui/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { ChangePasswordForm } from "@/features/auth/components/change-password-form";
import { ProfileForm } from "@/features/auth/components/profile-form";

export const metadata: Metadata = { title: "My profile" };

// Signed-out visitors are redirected to /login by proxy.ts.
export default function ProfilePage() {
  return (
    <PageContainer className="max-w-2xl!">
      <PageHeader title="My profile" />
      <div className="flex flex-col gap-6">
        <Card title="Profile details">
          <ProfileForm />
        </Card>
        <Card id="settings" className="scroll-mt-56" title="Change password">
          <ChangePasswordForm />
        </Card>
      </div>
    </PageContainer>
  );
}
