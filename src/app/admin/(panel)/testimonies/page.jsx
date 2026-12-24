import TestimoniesManager from "@/components/admin/TestimoniesManager";
import { requireAdminPage } from "@/utils/auth";
import { adminTestimonies } from "@/utils/content";

export default async function TestimoniesPage() {
  requireAdminPage();
  return <TestimoniesManager testimonies={await adminTestimonies()} />;
}
