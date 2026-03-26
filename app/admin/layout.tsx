import { AdminChrome } from "@/components/admin/admin-chrome";
import { requireAdminUser } from "@/lib/auth/guards";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAdminUser({ redirectTo: "/login" });

  return <AdminChrome>{children}</AdminChrome>;
}
