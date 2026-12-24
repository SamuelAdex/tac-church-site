import Image from "next/image";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { isAdmin } from "@/utils/auth";
import logo from "@/public/assets/logo/horizontal-white.png";

export default function Login() {
  if (isAdmin()) redirect("/admin/events");
  return (
    <main className="bg-ink-lemon grid min-h-[100svh] place-items-center px-5 py-12 text-paper">
      <div className="w-full max-w-sm">
        <Image src={logo} alt="The Arena of Champions" className="h-10 w-auto" sizes="200px" priority />
        <h1 className="display mt-12 text-display-md">Dashboard</h1>
        <p className="mt-3 text-paper/70">Sign in to manage events and testimonies.</p>
        <LoginForm />
      </div>
    </main>
  );
}
