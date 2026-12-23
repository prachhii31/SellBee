import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getCurrentUser } from "@/features/auth/auth.service";
import { getSettings } from "@/features/settings/settings.service";

export default async function MainLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();
  // Only look up the user when it matters (maintenance on), to keep normal page loads light.
  const isAdmin = settings.maintenanceMode && (await getCurrentUser())?.role === "admin";
  const closed = settings.maintenanceMode && !isAdmin;

  return (
    <div className="marketplace-layout flex flex-1 flex-col">
      {settings.announcement && (
        <div className="bg-brand px-4 py-2 text-center text-sm text-white">{settings.announcement}</div>
      )}
      {isAdmin && (
        <div className="bg-yellow-300 px-4 py-1 text-center text-sm text-black">
          🛠️ Maintenance mode is ON: only admins can see the site.
        </div>
      )}
      <Header />
      <main className="flex-1">
        {closed ? (
          <div className="mx-auto max-w-xl px-4 py-24 text-center">
            <p className="text-5xl">🛠️</p>
            <h1 className="mt-4 text-3xl font-semibold">Under maintenance</h1>
            <p className="mt-3 text-gray-500">{settings.maintenanceMessage}</p>
          </div>
        ) : (
          children
        )}
      </main>
      <Footer />
    </div>
  );
}
