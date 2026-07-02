"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, FormField, Heading, Input, Text, VStack } from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { useSession } from "@/lib/session";
import { isDemoMode } from "@/lib/supabase/client";

export default function LoginPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { signIn, account } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    const err = await signIn(email, password);
    setBusy(false);
    if (err) {
      setError(err);
    } else {
      router.push("/");
    }
  };

  return (
    <div className="cms-frame-auth">
      <div className="cms-auth-panel">
        <div className="cms-auth-brand">
          <div className="cms-account-mark cms-account-mark-lg">GP</div>
          <Text size="sm" tone="muted">{t("app.title")}</Text>
        </div>
        <VStack gap={2} align="center" style={{ marginBottom: "var(--bds-space-4)" }}>
          <Heading as="h1" size="xl">{t("login.title")}</Heading>
          <Text size="sm" tone="muted">{t("login.subtitle")}</Text>
        </VStack>
        <Card variant="elevated" padding="lg" style={{ width: "100%", maxWidth: 400 }}>
          <VStack gap={4}>
            <FormField label={t("login.account")}>
              <Input defaultValue={account.name} readOnly />
            </FormField>
            <FormField label={t("login.email")} isRequired>
              <Input
                type="email"
                placeholder={t("login.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </FormField>
            <FormField label={t("login.password")} isRequired>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </FormField>
            {error ? <Text size="sm" tone="danger">{error}</Text> : null}
            <Button color="primary" variant="solid" fullWidth disabled={busy} onClick={submit}>
              {t("login.submit")}
            </Button>
            <Text size="sm" tone="primary" align="center">{t("login.forgot")}</Text>
          </VStack>
        </Card>
        <VStack gap={3} style={{ width: "100%", maxWidth: 400, marginTop: "var(--bds-space-6)" }}>
          {isDemoMode() ? <Text size="xs" tone="subtle">{t("login.demoNote")}</Text> : null}
          <Text size="xs" tone="subtle">{t("login.isolationNote")}</Text>
        </VStack>
      </div>
    </div>
  );
}
