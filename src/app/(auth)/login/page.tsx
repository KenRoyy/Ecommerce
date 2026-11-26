import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/login-form";
import { safeRedirectPath } from "@/lib/utils/redirect";

export const metadata: Metadata = {
  title: "Iniciar sesión",
};

export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{
    next?: string | null;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next } = await searchParams;

  return <LoginForm next={safeRedirectPath(next, "/account")} />;
}
