import { BottomNav } from "@/components/BottomNav";

export const dynamic = "force-dynamic";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-10">
      <main className="mx-auto w-full max-w-3xl px-4 py-6">{children}</main>
      <BottomNav />
    </div>
  );
}
