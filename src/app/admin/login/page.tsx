import type { Metadata } from "next";
import { BrandMark } from "@/components/brand-mark";
import { siteConfig } from "@/lib/config";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <BrandMark />
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
              Sign in to {siteConfig.name}
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              Admin access to the product catalog.
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
