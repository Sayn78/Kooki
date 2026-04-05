import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/Sidebar";
import BottomNav from "@/components/BottomNav";

// Layout protégé — redirige vers /login si pas de session
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div
      className="relative flex min-h-screen bg-cover bg-center bg-fixed"
      style={{ backgroundImage: "url('/background/background2.jpg')" }}
    >
      <div className="fixed inset-0 dark:bg-black/50 transition-colors duration-300 pointer-events-none" aria-hidden="true" />
      <Sidebar userEmail={user.email ?? ""} />
      <main className="relative z-10 flex-1 md:ml-64 p-4 md:p-8 pb-20 md:pb-8" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>{children}</main>
      <BottomNav />
    </div>
  );
}
