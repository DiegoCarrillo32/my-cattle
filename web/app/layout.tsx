import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { DEFAULT_LOCALE, translate } from "@/lib/i18n/translate";

export const metadata: Metadata = {
  title: translate(DEFAULT_LOCALE, "app.title"),
  description: translate(DEFAULT_LOCALE, "app.accountKind"),
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: translate(DEFAULT_LOCALE, "app.title") },
};

export const viewport: Viewport = {
  themeColor: "#3f72af",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={DEFAULT_LOCALE} data-theme="light">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
