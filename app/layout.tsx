import type { Metadata } from "next";
import { Nunito_Sans } from "next/font/google";
import Link from "next/link";
import { AccountMenu } from "@/components/account-menu";
import { AuthProgressSync } from "@/components/auth-progress-sync";
import { SiteNav } from "@/components/site-nav";
import { getAccessState } from "@/lib/access";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "rurueng",
  description: "A beginner-friendly English learning site for elementary students."
};

const navItems = [
  { href: "/", label: "Home" },
  { href: "/topics", label: "Topics" },
  { href: "/progress", label: "Progress" }
];

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const access = await getAccessState();

  return (
    <html lang="en">
      <body className={nunitoSans.className}>
        <div className="min-h-screen">
          <header className="w-full">
            <div className="page-shell py-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <Link href="/" className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-[1.4rem] bg-[linear-gradient(145deg,rgba(233,239,255,0.95),rgba(239,248,245,0.92))] text-lg font-bold shadow-sm">
                    <span className="text-slate-700">ru</span>
                    <span className="text-[var(--brand-dark)]">eng</span>
                  </div>
                  <div className="space-y-1">
                    <div className="text-[2rem] font-bold tracking-[-0.015em] text-slate-900 md:text-[2.15rem]">
                      <span className="text-slate-800">ruru</span>
                      <span className="text-[var(--brand-dark)]">eng</span>
                    </div>
                    <div className="text-sm leading-6 text-slate-500 md:text-[0.96rem]">
                      Grammar and reading lessons
                    </div>
                  </div>
                </Link>
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <SiteNav items={navItems} />
                  <AccountMenu user={access.user} guestMode={access.guestMode} />
                </div>
              </div>
            </div>
          </header>
          <AuthProgressSync user={access.user} />
          <main className="page-fade pb-16 pt-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
