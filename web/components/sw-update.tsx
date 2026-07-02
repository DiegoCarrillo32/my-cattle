"use client";

// SW versioning strategy (§2.4, rule §6.4-16): when a new service worker is
// waiting, prompt the user to reload instead of silently skip-waiting.

import { useEffect, useState } from "react";
import { Button, Card, HStack, Text } from "@/components/ui";
import { useI18n } from "@/lib/i18n";

export function SwUpdatePrompt() {
  const { t } = useI18n();
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg) return;
      if (reg.waiting) setWaiting(reg.waiting);
      reg.addEventListener("updatefound", () => {
        const sw = reg.installing;
        if (!sw) return;
        sw.addEventListener("statechange", () => {
          if (sw.state === "installed" && navigator.serviceWorker.controller) setWaiting(sw);
        });
      });
    });
  }, []);

  if (!waiting) return null;

  return (
    <div style={{ position: "fixed", bottom: 16, right: 16, zIndex: 1600 }}>
      <Card variant="elevated" padding="sm">
        <HStack gap={3} align="center">
          <Text size="sm">{t("app.updateAvailable")}</Text>
          <Button
            size="sm"
            color="primary"
            variant="solid"
            onClick={() => {
              waiting.postMessage({ type: "SKIP_WAITING" });
              waiting.addEventListener("statechange", () => {
                if (waiting.state === "activated") window.location.reload();
              });
            }}
          >
            {t("app.reload")}
          </Button>
        </HStack>
      </Card>
    </div>
  );
}
