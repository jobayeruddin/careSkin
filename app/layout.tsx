import "@/styles/globals.css";
import { Metadata, Viewport } from "next";
import clsx from "clsx";

import { Providers } from "./providers";

import { siteConfig } from "@/config/site";
import { fontMono, fontSans } from "@/config/fonts";
import { Navbar } from "@/components/navbar";
import { AdminModeProvider } from "@/components/admin-mode";
import { RouteProgress } from "@/components/route-progress";
import { getCurrentProfile } from "@/lib/session";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F5F1" },
    { media: "(prefers-color-scheme: dark)", color: "#191C21" },
  ],
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();

  return (
    <html suppressHydrationWarning lang="en">
      <head />
      <body
        className={clsx(
          "min-h-screen bg-background font-sans text-foreground antialiased",
          fontSans.variable,
          fontMono.variable,
        )}
      >
        <Providers
          themeProps={{
            attribute: "class",
            defaultTheme: "dark",
            enableSystem: false,
          }}
        >
          <AdminModeProvider>
            <RouteProgress />
            <div className="relative flex min-h-screen flex-col">
              <Navbar
                user={
                  profile
                    ? {
                        email: profile.email,
                        fullName: profile.full_name,
                        role: profile.role,
                      }
                    : null
                }
              />
              <main
                className={clsx(
                  "flex-grow",
                  profile && "container mx-auto max-w-7xl px-6",
                )}
              >
                {children}
              </main>
            </div>
          </AdminModeProvider>
        </Providers>
      </body>
    </html>
  );
}
