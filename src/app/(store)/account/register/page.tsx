import type { Metadata } from "next";
import { AuthCard } from "@/components/ui/auth-card";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create account"
      subtitle="Join for faster checkout and exclusive deals."
      fields={[
        { label: "Full name", name: "name", type: "text", autoComplete: "name" },
        { label: "Email", name: "email", type: "email", autoComplete: "email" },
        { label: "Password", name: "password", type: "password", autoComplete: "new-password" },
      ]}
      submit="Create account"
      footer={{ text: "Already have an account?", linkLabel: "Log in", href: "/account/login" }}
    />
  );
}
