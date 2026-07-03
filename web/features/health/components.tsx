"use client";

import { useState } from "react";
import {
  Alert, Badge, Button, Card, FormField, Input, Select, Table, Tbody, Td, Text, Th, Thead, Tr, VStack,
} from "@/components/ui";
import { Page, QueryGate, SectionHeading, StatCard } from "@/components/shell";
import { IconHealth } from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { useAnimals, useCreateHealthEvent, useHealthEvents } from "@/lib/hooks";
import { isoToday } from "@/lib/dates";
import type { HealthEventType } from "@/lib/types";

const HEALTH_TONE = { vaccine: "primary", deworming: "warning", other: "neutral" } as const;

export function HealthScreen() {
  const { t, formatDate } = useI18n();
  const eventsQ = useHealthEvents();
  const animalsQ = useAnimals();
  const events = [...(eventsQ.data ?? [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  const animals = animalsQ.data ?? [];
  const createEvent = useCreateHealthEvent();
  const animalById = new Map(animals.map((a) => [a.id, a]));

  const vaccineCount = events.filter((e) => e.type === "vaccine").length;
  const dewormingCount = events.filter((e) => e.type === "deworming").length;

  const [animalId, setAnimalId] = useState("");
  const [type, setType] = useState<HealthEventType>("vaccine");
  const [product, setProduct] = useState("");
  const [date, setDate] = useState(isoToday());

  const save = async () => {
    if (!animalId || !product) return;
    try {
      await createEvent.mutateAsync({ animalId, type, product, date });
      setProduct("");
    } catch {
      // surfaced via mutation.isError
    }
  };

  return (
    <Page title={t("health.title")} subtitle={t("health.subtitle")}>
      <QueryGate queries={[eventsQ, animalsQ]}>
      <div className="cms-grid-3" style={{ marginBottom: "var(--bds-space-6)" }}>
        <StatCard label={t("health.eventsRegistered")} value={events.length} icon={<IconHealth size={18} />} />
        <StatCard label={t("health.vaccines")} value={vaccineCount} tone="primary" icon={<IconHealth size={18} />} />
        <StatCard label={t("health.dewormings")} value={dewormingCount} tone="danger" icon={<IconHealth size={18} />} />
      </div>

      <div className="cms-form-2col">
        <Card variant="outline" padding="none">
          <Table>
            <Thead>
              <Tr>
                <Th>{t("health.colDate")}</Th>
                <Th>{t("health.colAnimal")}</Th>
                <Th>{t("health.colType")}</Th>
                <Th>{t("health.colProduct")}</Th>
              </Tr>
            </Thead>
            <Tbody>
              {events.map((e) => (
                <Tr key={e.id}>
                  <Td>{formatDate(e.date)}</Td>
                  <Td><Text weight="semibold" size="sm">{animalById.get(e.animalId)?.tag}</Text></Td>
                  <Td><Badge tone={HEALTH_TONE[e.type]} variant="soft">{t(`enums.healthType.${e.type}`)}</Badge></Td>
                  <Td>{e.product}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Card>

        <Card variant="outline" padding="lg">
          <SectionHeading title={t("health.registerEvent")} />
          <VStack gap={4}>
            <FormField label={t("health.animal")} isRequired>
              <Select value={animalId} onChange={(e) => setAnimalId(e.target.value)}>
                <option value="">{t("health.chooseAnimal")}</option>
                {animals.map((a) => <option key={a.id} value={a.id}>{a.tag}</option>)}
              </Select>
            </FormField>
            <FormField label={t("health.eventType")} isRequired>
              <Select value={type} onChange={(e) => setType(e.target.value as HealthEventType)}>
                {(["vaccine", "deworming", "other"] as const).map((x) => (
                  <option key={x} value={x}>{t(`enums.healthType.${x}`)}</option>
                ))}
              </Select>
            </FormField>
            <FormField label={t("health.product")} isRequired>
              <Input placeholder={t("health.productPlaceholder")} value={product} onChange={(e) => setProduct(e.target.value)} />
            </FormField>
            <FormField label={t("health.date")} isRequired>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </FormField>
            {createEvent.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
            <Button color="primary" variant="solid" fullWidth disabled={createEvent.isPending} onClick={save} style={{ marginTop: "var(--bds-space-2)" }}>
              {t("health.save")}
            </Button>
          </VStack>
        </Card>
      </div>
      </QueryGate>
    </Page>
  );
}
