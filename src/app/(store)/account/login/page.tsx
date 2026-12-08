import type { Metadata } from "next";
import { AuthCard } from "@/components/ui/auth-card";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Log in"
      subtitle="Track orders and check out faster."
      fields={[
        { label: "Email", name: "email", type: "email", autoComplete: "email" },
        { label: "Password", name: "password", type: "password", autoComplete: "current-password" },
      ]}
      submit="Sign in"
      showForgot
      footer={{ text: "New to Voltix?", linkLabel: "Create an account", href: "/account/register" }}
    />
  );
}
