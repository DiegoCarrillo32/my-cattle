"use client";

import { useState } from "react";
import {
  Alert, Badge, Button, Card, FormField, Heading, HStack, Input, RadioGroup, Select,
  Table, Tabs, Tbody, Td, Text, Th, Thead, Tr, VStack,
} from "@/components/ui";
import { BreedChips, Page, QueryGate, SectionHeading } from "@/components/shell";
import { useI18n } from "@/lib/i18n";
import { useAnimals, useBirths, useCreateMating, useFarms, useMatings } from "@/lib/hooks";
import { isoToday } from "@/lib/dates";
import type { MatingMethod, MatingResult } from "@/lib/types";

const MATING_TONE = { pending: "warning", pregnant: "success", failed: "danger" } as const;

export function BreedingScreen() {
  const { t } = useI18n();
  const [tab, setTab] = useState("matings");
  return (
    <Page
      title={tab === "matings" ? t("breeding.matingsTitle") : t("breeding.birthsTitle")}
      subtitle={tab === "matings" ? t("breeding.matingsSubtitle") : t("breeding.birthsSubtitle")}
    >
      <Tabs
        value={tab}
        onChange={setTab}
        variant="pill"
        style={{ marginBottom: "var(--bds-space-6)" }}
        tabs={[
          { value: "matings", label: t("breeding.tabMatings") },
          { value: "births", label: t("breeding.tabBirths") },
        ]}
      />
      {tab === "matings" ? <MatingsSection /> : <BirthsSection />}
    </Page>
  );
}

function MatingsSection() {
  const { t, formatDate } = useI18n();
  const matingsQ = useMatings();
  const animalsQ = useAnimals();
  const matings = [...(matingsQ.data ?? [])].sort((a, b) => (a.serviceDate < b.serviceDate ? 1 : -1));
  const animals = animalsQ.data ?? [];
  const createMating = useCreateMating();
  const animalById = new Map(animals.map((a) => [a.id, a]));
  const females = animals.filter((a) => a.sex === "female" && a.status === "active");
  const males = animals.filter((a) => a.sex === "male" && a.status === "active");

  const [damId, setDamId] = useState("");
  const [method, setMethod] = useState<MatingMethod>("artificial_insemination");
  const [sireId, setSireId] = useState("");
  const [externalName, setExternalName] = useState("");
  const [externalBreed, setExternalBreed] = useState("");
  const [serviceDate, setServiceDate] = useState(isoToday());
  const [result, setResult] = useState<MatingResult>("pending");

  const save = async () => {
    if (!damId) return;
    try {
      await createMating.mutateAsync({
        damId,
        sireId: sireId || null,
        externalSire: !sireId && externalName ? { name: externalName, breed: externalBreed || externalName } : null,
        method,
        serviceDate,
        result,
      });
      setDamId("");
      setSireId("");
      setExternalName("");
      setExternalBreed("");
    } catch {
      // surfaced via mutation.isError
    }
  };

  return (
    <QueryGate queries={[matingsQ, animalsQ]}>
    <div className="cms-form-2col">
      <Card variant="outline" padding="none">
        <Table>
          <Thead>
            <Tr>
              <Th>{t("breeding.colDate")}</Th>
              <Th>{t("breeding.colDam")}</Th>
              <Th>{t("breeding.colSire")}</Th>
              <Th>{t("breeding.colMethod")}</Th>
              <Th>{t("breeding.colResult")}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {matings.map((m) => (
              <Tr key={m.id}>
                <Td>{formatDate(m.serviceDate)}</Td>
                <Td><Text weight="semibold" size="sm">{animalById.get(m.damId)?.tag}</Text></Td>
                <Td>
                  {m.sireId
                    ? animalById.get(m.sireId)?.tag
                    : m.externalSire
                      ? t("breeding.external", { name: m.externalSire.name })
                      : t("app.none")}
                </Td>
                <Td>{t(`enums.matingMethod.${m.method}`)}</Td>
                <Td><Badge tone={MATING_TONE[m.result]} variant="soft">{t(`enums.matingResult.${m.result}`)}</Badge></Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      </Card>

      <Card variant="outline" padding="lg">
        <SectionHeading title={t("breeding.registerMating")} />
        <VStack gap={4}>
          <FormField label={t("breeding.dam")} isRequired>
            <Select value={damId} onChange={(e) => setDamId(e.target.value)}>
              <option value="">{t("breeding.chooseFemale")}</option>
              {females.map((a) => <option key={a.id} value={a.id}>{a.tag}</option>)}
            </Select>
          </FormField>
          <FormField label={t("breeding.method")} isRequired>
            <RadioGroup
              name="mating-method"
              value={method}
              onChange={(v) => setMethod(v as MatingMethod)}
              options={[
                { value: "natural", label: t("enums.matingMethod.natural") },
                { value: "artificial_insemination", label: t("enums.matingMethod.artificial_insemination") },
              ]}
            />
          </FormField>
          <FormField label={t("breeding.internalSire")} helperText={t("breeding.sireHelp")}>
            <Select value={sireId} onChange={(e) => setSireId(e.target.value)}>
              <option value="">{t("app.none")}</option>
              {males.map((a) => <option key={a.id} value={a.id}>{a.tag}</option>)}
            </Select>
          </FormField>
          {!sireId ? (
            <HStack gap={4} align="start">
              <FormField label={t("breeding.externalSireName")} style={{ flex: 1 }}>
                <Input placeholder={t("breeding.sirePlaceholder")} value={externalName} onChange={(e) => setExternalName(e.target.value)} />
              </FormField>
              <FormField label={t("animalAdd.sireBreed")} style={{ flex: 1 }}>
                <Input placeholder={t("animalAdd.sireBreedPlaceholder")} value={externalBreed} onChange={(e) => setExternalBreed(e.target.value)} />
              </FormField>
            </HStack>
          ) : null}
          <FormField label={t("breeding.serviceDate")} isRequired>
            <Input type="date" value={serviceDate} onChange={(e) => setServiceDate(e.target.value)} />
          </FormField>
          <FormField label={t("breeding.result")} isRequired>
            <Select value={result} onChange={(e) => setResult(e.target.value as MatingResult)}>
              {(["pending", "pregnant", "failed"] as const).map((r) => (
                <option key={r} value={r}>{t(`enums.matingResult.${r}`)}</option>
              ))}
            </Select>
          </FormField>
          {createMating.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
          <Button color="primary" variant="solid" fullWidth disabled={createMating.isPending} onClick={save}>
            {t("breeding.saveMating")}
          </Button>
        </VStack>
      </Card>
    </div>
    </QueryGate>
  );
}

function BirthsSection() {
  const { t, formatDate } = useI18n();
  const birthsQ = useBirths();
  const matingsQ = useMatings();
  const animalsQ = useAnimals();
  const farmsQ = useFarms();
  const births = [...(birthsQ.data ?? [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  const matings = matingsQ.data ?? [];
  const animals = animalsQ.data ?? [];
  const farms = farmsQ.data ?? [];
  const animalById = new Map(animals.map((a) => [a.id, a]));
  const farmById = new Map(farms.map((f) => [f.id, f]));

  return (
    <QueryGate queries={[birthsQ, matingsQ, animalsQ, farmsQ]}>
    <div className="cms-birth-grid">
      {births.map((b) => {
        const calf = animalById.get(b.animalId);
        if (!calf) return null;
        const mating = matings.find((m) => m.id === b.matingId) || null;
        const dam = mating ? animalById.get(mating.damId) : calf.damId ? animalById.get(calf.damId) : null;
        const sire = mating?.sireId ? animalById.get(mating.sireId) : calf.sireId ? animalById.get(calf.sireId) : null;
        return (
          <Card variant="outline" padding="lg" key={b.id}>
            <HStack justify="between" align="start">
              <HStack gap={3} align="center">
                <div className="cms-animal-avatar cms-animal-avatar-sm">{calf.tag.slice(-2)}</div>
                <VStack gap={1}>
                  <Heading as="h3" size="sm">{calf.tag}</Heading>
                  <Text size="xs" tone="muted">{t(`enums.sex.${calf.sex}`)} · {formatDate(b.date)}</Text>
                </VStack>
              </HStack>
              <Badge tone="primary" variant="soft">{t("breeding.bornOnFarm")}</Badge>
            </HStack>
            <div className="cms-birth-lineage">
              <VStack gap={1}><Text size="xs" tone="muted">{t("breeding.dam2")}</Text><Text weight="medium" size="sm">{dam?.tag ?? t("app.unknownF")}</Text></VStack>
              <VStack gap={1}><Text size="xs" tone="muted">{t("breeding.sire2")}</Text><Text weight="medium" size="sm">{sire?.tag ?? mating?.externalSire?.name ?? calf.sireBreed ?? t("app.unknownM")}</Text></VStack>
              <VStack gap={1}><Text size="xs" tone="muted">{t("breeding.service")}</Text><Text weight="medium" size="sm">{mating ? t(`enums.matingMethod.${mating.method}`) : t("app.noData")}</Text></VStack>
              <VStack gap={1}><Text size="xs" tone="muted">{t("breeding.farm")}</Text><Text weight="medium" size="sm">{farmById.get(b.farmId)?.name}</Text></VStack>
            </div>
            <BreedChips composition={calf.breedComposition} />
          </Card>
        );
      })}
    </div>
    </QueryGate>
  );
}
