import { AccessForm } from "@/components/AccessForm";

export const dynamic = "force-dynamic";

export default function AccessPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <AccessForm />
    </main>
  );
}
