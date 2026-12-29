import CathedralExplorer from "@/components/ui/CathedralExplorer";
import Header from "@/components/ui/Header";

const DESCRIPTION =
  "Walk around and step inside the future cathedral of The Arena of Champions in 3D, and support the church building project.";

export const metadata = {
  title: "The Cathedral Project",
  description: DESCRIPTION,
  alternates: { canonical: "/cathedral" },
  openGraph: { title: "The Cathedral Project — The Arena of Champions", description: DESCRIPTION, url: "/cathedral" },
};

export default function CathedralPage() {
  return (
    <>
      <Header />
      <CathedralExplorer />
    </>
  );
}
