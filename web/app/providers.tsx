"use client";

import { I18nProvider } from "@/lib/i18n";
import { QueryProvider } from "@/lib/query/provider";
import { SessionProvider } from "@/lib/session";
import { ThemeProvider } from "@/components/ui";
import { SwUpdatePrompt } from "@/components/sw-update";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <ThemeProvider>
        <QueryProvider>
          <SessionProvider>
            {children}
            <SwUpdatePrompt />
          </SessionProvider>
        </QueryProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}
