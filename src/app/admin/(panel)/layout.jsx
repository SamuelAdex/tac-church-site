import AdminNav from "@/components/admin/AdminNav";
import { requireAdminPage } from "@/utils/auth";

export default function PanelLayout({ children }) {
  requireAdminPage();
  return (
    <div className="min-h-[100svh] bg-bone">
      <AdminNav />
      <main className="shell !max-w-5xl py-10 md:py-14">{children}</main>
    </div>
  );
}
