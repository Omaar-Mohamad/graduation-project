import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default async function DashboardLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const session = await auth();

  // Protect every dashboard route: unauthenticated visitors go to login.
  if (!session?.user) {
    redirect(`/${locale}/login`);
  }

  return <DashboardShell user={session.user}>{children}</DashboardShell>;
}
