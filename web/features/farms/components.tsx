"use client";

import { useState } from "react";
import {
  Alert, Button, Card, FormField, Heading, HStack, Input, Select, Table, Tbody, Td, Text, Th, Thead, Tr, VStack,
} from "@/components/ui";
import { Page, QueryGate, SectionHeading } from "@/components/shell";
import { IconMapPin, IconPlus } from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { useAnimals, useCreateFarm, useFarms, useMovements, useTransferAnimal } from "@/lib/hooks";
import { isoToday } from "@/lib/dates";

export function FarmsScreen() {
  const { t, formatDate } = useI18n();
  const farmsQ = useFarms();
  const animalsQ = useAnimals();
  const movementsQ = useMovements();
  const farms = farmsQ.data ?? [];
  const animals = animalsQ.data ?? [];
  const movements = [...(movementsQ.data ?? [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  const transfer = useTransferAnimal();
  const createFarm = useCreateFarm();
  const animalById = new Map(animals.map((a) => [a.id, a]));
  const farmById = new Map(farms.map((f) => [f.id, f]));

  const [animalId, setAnimalId] = useState("");
  const [toFarmId, setToFarmId] = useState("");
  const [date, setDate] = useState(isoToday());

  const [showNewFarm, setShowNewFarm] = useState(false);
  const [farmName, setFarmName] = useState("");
  const [farmLocation, setFarmLocation] = useState("");
  const [farmRole, setFarmRole] = useState("");

  const doTransfer = async () => {
    const animal = animalById.get(animalId);
    if (!animal || !toFarmId || toFarmId === animal.farmId) return;
    try {
      await transfer.mutateAsync({ animalId, fromFarmId: animal.farmId, toFarmId, date });
      setAnimalId("");
      setToFarmId("");
    } catch {
      // surfaced via mutation.isError
    }
  };

  const saveFarm = async () => {
    if (!farmName) return;
    try {
      await createFarm.mutateAsync({ name: farmName, location: farmLocation, role: farmRole });
      setFarmName("");
      setFarmLocation("");
      setFarmRole("");
      setShowNewFarm(false);
    } catch {
      // surfaced via mutation.isError
    }
  };

  return (
    <Page
      title={t("farms.title")}
      subtitle={t("farms.subtitle")}
      actions={
        <Button leftIcon={<IconPlus size={16} />} variant="solid" color="primary" onClick={() => setShowNewFarm((v) => !v)}>
          {t("farms.new")}
        </Button>
      }
    >
      {showNewFarm ? (
        <Card variant="outline" padding="lg" style={{ marginBottom: "var(--bds-space-6)" }}>
          <SectionHeading title={t("farms.new")} />
          <HStack gap={4} wrap align="end">
            <FormField label={t("farms.name")} isRequired style={{ flex: 1, minWidth: 200 }}>
              <Input value={farmName} onChange={(e) => setFarmName(e.target.value)} />
            </FormField>
            <FormField label={t("farms.location")} style={{ flex: 1, minWidth: 160 }}>
              <Input value={farmLocation} onChange={(e) => setFarmLocation(e.target.value)} />
            </FormField>
            <FormField label={t("farms.role")} style={{ flex: 1, minWidth: 160 }}>
              <Input value={farmRole} onChange={(e) => setFarmRole(e.target.value)} />
            </FormField>
            <Button color="primary" variant="solid" disabled={createFarm.isPending} onClick={saveFarm}>
              {t("farms.saveFarm")}
            </Button>
          </HStack>
          {createFarm.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
        </Card>
      ) : null}

      <QueryGate queries={[farmsQ, animalsQ, movementsQ]}>
      <div className="cms-grid-2col" style={{ marginBottom: "var(--bds-space-6)" }}>
        {farms.map((f) => {
          const head = animals.filter((a) => a.farmId === f.id && a.status === "active").length;
          return (
            <Card variant="outline" padding="lg" key={f.id}>
              <HStack justify="between" align="start">
                <HStack gap={3} align="center">
                  <div className="cms-farm-icon"><IconMapPin size={20} /></div>
                  <VStack gap={1}>
                    <Heading as="h3" size="md">{f.name}</Heading>
                    <Text size="sm" tone="muted">{[f.location, f.role].filter(Boolean).join(" · ")}</Text>
                  </VStack>
                </HStack>
                <VStack gap={0} align="end">
                  <Heading as="h4" size="lg">{head}</Heading>
                  <Text size="xs" tone="muted">{t("farms.activeHeads")}</Text>
                </VStack>
              </HStack>
            </Card>
          );
        })}
      </div>

      <div className="cms-form-2col">
        <Card variant="outline" padding="none">
          <div style={{ padding: "var(--bds-space-5) var(--bds-space-5) 0" }}>
            <SectionHeading title={t("farms.movementHistory")} />
          </div>
          <Table>
            <Thead>
              <Tr>
                <Th>{t("farms.colDate")}</Th>
                <Th>{t("farms.colAnimal")}</Th>
                <Th>{t("farms.colFrom")}</Th>
                <Th>{t("farms.colTo")}</Th>
              </Tr>
            </Thead>
            <Tbody>
              {movements.map((m) => (
                <Tr key={m.id}>
                  <Td>{formatDate(m.date)}</Td>
                  <Td><Text weight="semibold" size="sm">{animalById.get(m.animalId)?.tag}</Text></Td>
                  <Td>{farmById.get(m.fromFarmId)?.name}</Td>
                  <Td>{farmById.get(m.toFarmId)?.name}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Card>

        <Card variant="outline" padding="lg">
          <SectionHeading title={t("farms.transferAnimal")} />
          <VStack gap={4}>
            <FormField label={t("farms.animal")} isRequired>
              <Select value={animalId} onChange={(e) => setAnimalId(e.target.value)}>
                <option value="">{t("farms.chooseAnimal")}</option>
                {animals.filter((a) => a.status === "active").map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.tag} — {farmById.get(a.farmId)?.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label={t("farms.destFarm")} isRequired>
              <Select value={toFarmId} onChange={(e) => setToFarmId(e.target.value)}>
                <option value="">{t("farms.chooseFarm")}</option>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </Select>
            </FormField>
            <FormField label={t("farms.transferDate")} isRequired>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </FormField>
            {transfer.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
            <Button color="primary" variant="solid" fullWidth disabled={transfer.isPending} onClick={doTransfer}>
              {t("farms.registerTransfer")}
            </Button>
          </VStack>
        </Card>
      </div>
      </QueryGate>
    </Page>
  );
}
