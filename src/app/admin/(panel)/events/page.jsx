import EventsManager from "@/components/admin/EventsManager";
import { requireAdminPage } from "@/utils/auth";
import { adminEvents } from "@/utils/content";

export default async function EventsPage() {
  requireAdminPage();
  return <EventsManager events={await adminEvents()} now={Date.now()} />;
}
