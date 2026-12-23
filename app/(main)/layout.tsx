import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getSettings } from "@/features/settings/settings.service";

export default async function MainLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <div className="marketplace-layout flex bg-linear-to-b from-[#eaf3ff] via-[#f5f9ff] to-white flex-1 flex-col">
      {settings.announcement && (
        <div className="bg-brand px-4 py-2 text-center text-sm text-white">{settings.announcement}</div>
      )}
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
