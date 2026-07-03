"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert, Badge, Button, Card, FormField, Heading, HStack, Input, RadioGroup, Select,
  Table, Tabs, Tbody, Td, Text, Th, Thead, Tr, VStack, Divider,
} from "@/components/ui";
import { BreedChips, Page, QueryGate, SectionHeading } from "@/components/shell";
import { EVENT_ICON, IconClock, IconPlus } from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import {
  useAnimals, useCreateAnimal, useCreateBirth, useCreateTransaction, useFarms, useMatings, useTimeline,
} from "@/lib/hooks";
import { renderSummary } from "@/features/records/render";
import { isoToday } from "@/lib/dates";
import type { Animal, Sex } from "@/lib/types";

const STATUS_TONE = { active: "success", sold: "primary", dead: "danger" } as const;
const ORIGIN_TONE = { purchased: "neutral", born: "primary" } as const;

export function StatusBadge({ value }: { value: Animal["status"] }) {
  const { t } = useI18n();
  return <Badge tone={STATUS_TONE[value]} variant="soft">{t(`enums.status.${value}`)}</Badge>;
}
export function OriginBadge({ value }: { value: Animal["origin"] }) {
  const { t } = useI18n();
  return <Badge tone={ORIGIN_TONE[value]} variant="soft">{t(`enums.origin.${value}`)}</Badge>;
}

/* ---------------- list ---------------- */

export function AnimalsListScreen() {
  const { t, formatDate } = useI18n();
  const animalsQ = useAnimals();
  const farmsQ = useFarms();
  const animals = animalsQ.data ?? [];
  const farms = farmsQ.data ?? [];
  const farmById = new Map(farms.map((f) => [f.id, f]));

  const [search, setSearch] = useState("");
  const [farm, setFarm] = useState("");
  const [status, setStatus] = useState("");
  const [sex, setSex] = useState("");
  const [origin, setOrigin] = useState("");

  const rows = animals.filter(
    (a) =>
      (!search || a.tag.toLowerCase().includes(search.toLowerCase())) &&
      (!farm || a.farmId === farm) &&
      (!status || a.status === status) &&
      (!sex || a.sex === sex) &&
      (!origin || a.origin === origin),
  );

  return (
    <Page
      title={t("animals.title")}
      subtitle={t("animals.count", { count: animals.length })}
      search={t("animals.searchPlaceholder")}
      onSearch={setSearch}
      actions={
        <Link href="/animals/new">
          <Button leftIcon={<IconPlus size={16} />} variant="solid" color="primary">{t("animals.new")}</Button>
        </Link>
      }
    >
      <QueryGate queries={[animalsQ, farmsQ]}>
      <Card variant="outline" padding="md" style={{ marginBottom: "var(--bds-space-5)" }}>
        <HStack gap={3} wrap>
          <Select value={farm} onChange={(e) => setFarm(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("animals.allFarms")}</option>
            {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </Select>
          <Select value={status} onChange={(e) => setStatus(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("animals.allStatuses")}</option>
            {(["active", "sold", "dead"] as const).map((s) => (
              <option key={s} value={s}>{t(`enums.status.${s}`)}</option>
            ))}
          </Select>
          <Select value={sex} onChange={(e) => setSex(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("animals.allSexes")}</option>
            {(["male", "female"] as const).map((s) => (
              <option key={s} value={s}>{t(`enums.sex.${s}`)}</option>
            ))}
          </Select>
          <Select value={origin} onChange={(e) => setOrigin(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("animals.allOrigins")}</option>
            {(["purchased", "born"] as const).map((o) => (
              <option key={o} value={o}>{t(`enums.origin.${o}`)}</option>
            ))}
          </Select>
        </HStack>
      </Card>

      <Card variant="outline" padding="none">
        <Table>
          <Thead>
            <Tr>
              <Th>{t("animals.colTag")}</Th>
              <Th>{t("animals.colSex")}</Th>
              <Th className="cms-hide-sm">{t("animals.colOrigin")}</Th>
              <Th>{t("animals.colBreed")}</Th>
              <Th>{t("animals.colFarm")}</Th>
              <Th className="cms-hide-sm">{t("animals.colEntry")}</Th>
              <Th>{t("animals.colWeight")}</Th>
              <Th>{t("animals.colStatus")}</Th>
              <Th>{""}</Th>
            </Tr>
          </Thead>
          <Tbody>
            {rows.map((a) => (
              <Tr key={a.id}>
                <Td><Text weight="semibold" size="sm">{a.tag}</Text></Td>
                <Td>{t(`enums.sex.${a.sex}`)}</Td>
                <Td className="cms-hide-sm"><OriginBadge value={a.origin} /></Td>
                <Td><BreedChips composition={a.breedComposition} /></Td>
                <Td>{farmById.get(a.farmId)?.name}</Td>
                <Td className="cms-hide-sm">{formatDate(a.entryDate)}</Td>
                <Td>{a.currentWeight != null ? `${a.currentWeight} ${t("units.kg")}` : t("app.none")}</Td>
                <Td><StatusBadge value={a.status} /></Td>
                <Td>
                  <Link href={`/animals/${a.id}`}><Text size="sm" tone="primary">{t("animals.viewProfile")}</Text></Link>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
        {rows.length === 0 ? (
          <Text size="sm" tone="muted" style={{ padding: "var(--bds-space-5)" }}>{t("animals.empty")}</Text>
        ) : null}
      </Card>
      </QueryGate>
    </Page>
  );
}

/* ---------------- detail ---------------- */

export function AnimalDetailScreen({ animalId }: { animalId: string }) {
  const i18n = useI18n();
  const { t, formatDate } = i18n;
  const animalsQ = useAnimals();
  const farmsQ = useFarms();
  const timelineQ = useTimeline();
  const animals = animalsQ.data ?? [];
  const farms = farmsQ.data ?? [];
  const timeline = timelineQ.data ?? [];
  const [tab, setTab] = useState("genealogy");

  const a = animals.find((x) => x.id === animalId);
  if (!a) {
    return (
      <Page title={t("animals.title")}>
        <QueryGate queries={[animalsQ, farmsQ, timelineQ]}>
          <Text tone="muted">{t("animalDetail.notFound")}</Text>
        </QueryGate>
      </Page>
    );
  }
  const farmById = new Map(farms.map((f) => [f.id, f]));
  const dam = a.damId ? animals.find((x) => x.id === a.damId) : null;
  const sire = a.sireId ? animals.find((x) => x.id === a.sireId) : null;
  const history = timeline.filter((ev) => ev.animalId === a.id);

  return (
    <Page title={t("animalDetail.title", { tag: a.tag })} subtitle={t("animalDetail.subtitle")}>
      <Card variant="outline" padding="lg" style={{ marginBottom: "var(--bds-space-6)" }}>
        <HStack justify="between" align="start" wrap gap={4}>
          <HStack gap={4} align="center">
            <div className="cms-animal-avatar">{a.tag.slice(-2)}</div>
            <VStack gap={1}>
              <HStack gap={2} align="center">
                <Heading as="h2" size="lg">{a.tag}</Heading>
                <StatusBadge value={a.status} />
                <OriginBadge value={a.origin} />
              </HStack>
              <BreedChips composition={a.breedComposition} />
            </VStack>
          </HStack>
          <HStack gap={8} className="cms-detail-stats">
            <VStack gap={1}><Text size="xs" tone="muted">{t("animalDetail.sex")}</Text><Text weight="medium">{t(`enums.sex.${a.sex}`)}</Text></VStack>
            <VStack gap={1}><Text size="xs" tone="muted">{t("animalDetail.currentFarm")}</Text><Text weight="medium">{farmById.get(a.farmId)?.name}</Text></VStack>
            <VStack gap={1}><Text size="xs" tone="muted">{t("animalDetail.entryWeight")}</Text><Text weight="medium">{a.entryWeight} {t("units.kg")}</Text></VStack>
            <VStack gap={1}><Text size="xs" tone="muted">{t("animalDetail.entryDate")}</Text><Text weight="medium">{formatDate(a.entryDate)}</Text></VStack>
            <VStack gap={1}><Text size="xs" tone="muted">{t("animalDetail.currentWeight")}</Text><Text weight="medium">{a.currentWeight != null ? `${a.currentWeight} ${t("units.kg")}` : t("app.none")}</Text></VStack>
          </HStack>
        </HStack>
      </Card>

      <Tabs
        value={tab}
        onChange={setTab}
        variant="line"
        tabs={[
          { value: "genealogy", label: t("animalDetail.genealogy") },
          { value: "history", label: t("animalDetail.history", { count: history.length }) },
        ]}
      />

      {tab === "genealogy" ? (
        <Card variant="outline" padding="lg" style={{ marginTop: "var(--bds-space-4)" }}>
          <SectionHeading title={t("animalDetail.knownAncestry")} />
          <div className="cms-genealogy">
            <div className="cms-genealogy-node cms-genealogy-child">
              <Text size="xs" tone="muted">{t("animalDetail.calf")}</Text>
              <Text weight="semibold">{a.tag}</Text>
            </div>
            <div className="cms-genealogy-lines" />
            <div className="cms-genealogy-parents">
              <div className="cms-genealogy-node">
                <Text size="xs" tone="muted">{t("animalDetail.dam")}</Text>
                <Text weight="semibold">{dam ? dam.tag : a.damBreed || t("app.unknownF")}</Text>
                {dam ? <BreedChips composition={dam.breedComposition} /> : null}
              </div>
              <div className="cms-genealogy-node">
                <Text size="xs" tone="muted">{t("animalDetail.sire")}</Text>
                <Text weight="semibold">{sire ? sire.tag : a.sireBreed || t("app.unknownM")}</Text>
                {sire ? <BreedChips composition={sire.breedComposition} /> : null}
              </div>
            </div>
          </div>
          <Divider style={{ margin: "var(--bds-space-5) 0" }} />
          <Text size="sm" tone="muted">{t("animalDetail.compositionNote")}</Text>
        </Card>
      ) : (
        <Card variant="outline" padding="lg" style={{ marginTop: "var(--bds-space-4)" }}>
          <SectionHeading title={t("animalDetail.traceableHistory")} />
          <VStack gap={0}>
            {history.map((ev, i) => {
              const EvIcon = EVENT_ICON[ev.type] || IconClock;
              return (
                <div className="cms-activity-row" key={i}>
                  <div className="cms-activity-icon"><EvIcon size={16} /></div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <Text size="sm">{renderSummary(i18n, ev)}</Text>
                    <Text size="xs" tone="subtle">{formatDate(ev.date)}</Text>
                  </div>
                </div>
              );
            })}
            {history.length === 0 ? <Text size="sm" tone="muted">{t("animalDetail.noEvents")}</Text> : null}
          </VStack>
        </Card>
      )}
    </Page>
  );
}

/* ---------------- add (birth or purchase) ---------------- */

export function AnimalAddScreen() {
  const { t } = useI18n();
  const router = useRouter();
  const animalsQ = useAnimals();
  const farmsQ = useFarms();
  const matingsQ = useMatings();
  const animals = animalsQ.data ?? [];
  const farms = farmsQ.data ?? [];
  const matings = matingsQ.data ?? [];
  const createAnimal = useCreateAnimal();
  const createBirth = useCreateBirth();
  const createTransaction = useCreateTransaction();

  const [tab, setTab] = useState("birth");

  // ----- birth form -----
  const dams = animals.filter((a) => a.sex === "female" && a.status === "active");
  const [tag, setTag] = useState("");
  const [damId, setDamId] = useState("");
  const dam = animals.find((a) => a.id === damId) || null;
  const damMatings = matings.filter((m) => m.damId === damId && m.result !== "failed");
  const [matingId, setMatingId] = useState("");
  const mating = matings.find((m) => m.id === matingId) || null;
  const sire = mating?.sireId ? animals.find((a) => a.id === mating.sireId) : null;
  const [birthDate, setBirthDate] = useState(isoToday());
  const [birthWeight, setBirthWeight] = useState("33");
  const [sex, setSex] = useState<Sex>("female");
  const [farmOverride, setFarmOverride] = useState("");
  const birthFarmId = farmOverride || dam?.farmId || "";

  // §5.3: derived composition = half dam + half sire (animal or external breed)
  const derivedComposition = useMemo(() => {
    if (!dam) return null;
    const comp: Record<string, number> = {};
    const add = (src: Record<string, number> | null, factor: number) => {
      for (const [breed, pct] of Object.entries(src || {})) {
        comp[breed] = (comp[breed] || 0) + (pct * factor) / 100;
      }
    };
    add(dam.breedComposition, 50);
    if (sire) add(sire.breedComposition, 50);
    else if (mating?.externalSire) comp[mating.externalSire.breed] = (comp[mating.externalSire.breed] || 0) + 50;
    else return dam.breedComposition;
    return Object.fromEntries(Object.entries(comp).map(([k, v]) => [k, Math.round(v)]));
  }, [dam, sire, mating]);

  const saveBirth = async () => {
    if (!tag || !dam || !birthFarmId) return;
    try {
      const animalId = await createAnimal.mutateAsync({
        tag,
        sex,
        entryDate: birthDate,
        entryWeight: Number(birthWeight) || 0,
        origin: "born",
        farmId: birthFarmId,
        damId: dam.id,
        sireId: sire?.id ?? null,
        sireBreed: !sire && mating?.externalSire ? mating.externalSire.breed : null,
        breedComposition: derivedComposition,
      });
      await createBirth.mutateAsync({ animalId, matingId: mating?.id ?? null, farmId: birthFarmId, date: birthDate });
      router.push("/animals");
    } catch {
      // surfaced via mutation.isError
    }
  };

  // ----- purchase form -----
  const [pTag, setPTag] = useState("");
  const [pDate, setPDate] = useState(isoToday());
  const [pWeight, setPWeight] = useState("");
  const [pSex, setPSex] = useState<Sex>("male");
  const [pFarmId, setPFarmId] = useState("");
  const [pPrice, setPPrice] = useState("");
  const [pSireBreed, setPSireBreed] = useState("");
  const [pDamBreed, setPDamBreed] = useState("");

  const savePurchase = async () => {
    if (!pTag || !pFarmId) return;
    const composition: Record<string, number> = {};
    if (pSireBreed) composition[pSireBreed] = (composition[pSireBreed] || 0) + 50;
    if (pDamBreed) composition[pDamBreed] = (composition[pDamBreed] || 0) + 50;
    try {
      const animalId = await createAnimal.mutateAsync({
        tag: pTag,
        sex: pSex,
        entryDate: pDate,
        entryWeight: Number(pWeight) || 0,
        origin: "purchased",
        farmId: pFarmId,
        sireBreed: pSireBreed || null,
        damBreed: pDamBreed || null,
        breedComposition: Object.keys(composition).length ? composition : null,
      });
      if (pPrice) {
        await createTransaction.mutateAsync({ animalId, type: "purchase", date: pDate, price: Number(pPrice) });
      }
      router.push("/animals");
    } catch {
      // surfaced via mutation.isError
    }
  };

  return (
    <Page title={t("animalAdd.title")} subtitle={t("animalAdd.subtitle")}>
      <QueryGate queries={[animalsQ, farmsQ, matingsQ]}>
      <Tabs
        value={tab}
        onChange={setTab}
        variant="soft"
        tabs={[
          { value: "birth", label: t("animalAdd.tabBirth") },
          { value: "purchase", label: t("animalAdd.tabPurchase") },
        ]}
      />

      {tab === "birth" ? (
        <div className="cms-form-2col" style={{ marginTop: "var(--bds-space-5)" }}>
          <Card variant="outline" padding="lg">
            <SectionHeading title={t("animalAdd.birthData")} />
            <VStack gap={4}>
              <FormField label={t("animalAdd.tag")} isRequired>
                <Input placeholder={t("animalAdd.tagPlaceholder")} value={tag} onChange={(e) => setTag(e.target.value)} />
              </FormField>
              <FormField label={t("animalAdd.dam")} isRequired helperText={t("animalAdd.damHelp")}>
                <Select value={damId} onChange={(e) => { setDamId(e.target.value); setMatingId(""); setFarmOverride(""); }}>
                  <option value="">{t("breeding.chooseFemale")}</option>
                  {dams.map((a) => <option key={a.id} value={a.id}>{a.tag}</option>)}
                </Select>
              </FormField>
              <FormField label={t("animalAdd.linkedMating")} helperText={t("animalAdd.linkedMatingHelp")}>
                <Select value={matingId} onChange={(e) => setMatingId(e.target.value)}>
                  <option value="">{t("animalAdd.noMating")}</option>
                  {damMatings.map((m) => (
                    <option key={m.id} value={m.id}>
                      {t(`enums.matingMethod.${m.method}`)} — {m.serviceDate}
                    </option>
                  ))}
                </Select>
              </FormField>
              <HStack gap={4} align="start">
                <FormField label={t("animalAdd.birthDate")} isRequired style={{ flex: 1 }}>
                  <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
                </FormField>
                <FormField label={t("animalAdd.birthWeight")} isRequired style={{ flex: 1 }}>
                  <Input type="number" value={birthWeight} onChange={(e) => setBirthWeight(e.target.value)} />
                </FormField>
              </HStack>
              <FormField label={t("animalAdd.sex")} isRequired>
                <RadioGroup
                  name="sex-birth"
                  value={sex}
                  onChange={(v) => setSex(v as Sex)}
                  options={[
                    { value: "female", label: t("enums.sex.female") },
                    { value: "male", label: t("enums.sex.male") },
                  ]}
                />
              </FormField>
              <FormField label={t("animalAdd.farm")} helperText={t("animalAdd.farmHelp")}>
                <Select value={birthFarmId} onChange={(e) => setFarmOverride(e.target.value)}>
                  <option value="">{t("animalAdd.chooseFarm")}</option>
                  {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </Select>
              </FormField>
            </VStack>
          </Card>

          <VStack gap={5}>
            <Alert tone="primary">{t("animalAdd.autoFillNote")}</Alert>
            <Card variant="outline" padding="lg">
              <SectionHeading title={t("animalAdd.genealogyPreview")} />
              <VStack gap={4}>
                <HStack justify="between"><Text size="sm" tone="muted">{t("animalAdd.damLabel")}</Text><Text weight="medium">{dam ? dam.tag : t("app.noData")}</Text></HStack>
                <HStack justify="between"><Text size="sm" tone="muted">{t("animalAdd.sireLabel")}</Text><Text weight="medium">{sire ? sire.tag : mating?.externalSire?.name ?? t("app.noData")}</Text></HStack>
                <HStack justify="between" align="center"><Text size="sm" tone="muted">{t("animalAdd.composition")}</Text><BreedChips composition={derivedComposition} /></HStack>
              </VStack>
            </Card>
            {createAnimal.isError || createBirth.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
            <HStack gap={3} justify="end">
              <Button variant="ghost" color="neutral" onClick={() => router.push("/animals")}>{t("app.cancel")}</Button>
              <Button color="primary" variant="solid" disabled={createAnimal.isPending} onClick={saveBirth}>{t("animalAdd.saveEntry")}</Button>
            </HStack>
          </VStack>
        </div>
      ) : (
        <div className="cms-form-2col" style={{ marginTop: "var(--bds-space-5)" }}>
          <Card variant="outline" padding="lg">
            <SectionHeading title={t("animalAdd.purchaseData")} />
            <VStack gap={4}>
              <FormField label={t("animalAdd.tag")} isRequired>
                <Input placeholder={t("animalAdd.tagPlaceholder")} value={pTag} onChange={(e) => setPTag(e.target.value)} />
              </FormField>
              <HStack gap={4} align="start">
                <FormField label={t("animalAdd.entryDate")} isRequired style={{ flex: 1 }}>
                  <Input type="date" value={pDate} onChange={(e) => setPDate(e.target.value)} />
                </FormField>
                <FormField label={t("animalAdd.entryWeight")} isRequired style={{ flex: 1 }}>
                  <Input type="number" placeholder="230" value={pWeight} onChange={(e) => setPWeight(e.target.value)} />
                </FormField>
              </HStack>
              <FormField label={t("animalAdd.sex")} isRequired>
                <RadioGroup
                  name="sex-purchase"
                  value={pSex}
                  onChange={(v) => setPSex(v as Sex)}
                  options={[
                    { value: "male", label: t("enums.sex.male") },
                    { value: "female", label: t("enums.sex.female") },
                  ]}
                />
              </FormField>
              <FormField label={t("animalAdd.destFarm")} isRequired>
                <Select value={pFarmId} onChange={(e) => setPFarmId(e.target.value)}>
                  <option value="">{t("animalAdd.chooseFarm")}</option>
                  {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </Select>
              </FormField>
              <FormField label={t("animalAdd.purchasePrice")} isRequired>
                <Input leftElement="$" type="number" placeholder="420000" value={pPrice} onChange={(e) => setPPrice(e.target.value)} />
              </FormField>
              <HStack gap={4} align="start">
                <FormField label={t("animalAdd.sireBreed")} style={{ flex: 1 }}>
                  <Input placeholder={t("animalAdd.sireBreedPlaceholder")} value={pSireBreed} onChange={(e) => setPSireBreed(e.target.value)} />
                </FormField>
                <FormField label={t("animalAdd.damBreed")} style={{ flex: 1 }}>
                  <Input placeholder={t("animalAdd.damBreedPlaceholder")} value={pDamBreed} onChange={(e) => setPDamBreed(e.target.value)} />
                </FormField>
              </HStack>
            </VStack>
          </Card>
          <VStack gap={5}>
            <Alert tone="neutral">{t("animalAdd.purchaseGenealogyNote")}</Alert>
            {createAnimal.isError || createTransaction.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
            <HStack gap={3} justify="end">
              <Button variant="ghost" color="neutral" onClick={() => router.push("/animals")}>{t("app.cancel")}</Button>
              <Button color="primary" variant="solid" disabled={createAnimal.isPending} onClick={savePurchase}>{t("animalAdd.saveEntry")}</Button>
            </HStack>
          </VStack>
        </div>
      )}
      </QueryGate>
    </Page>
  );
}
