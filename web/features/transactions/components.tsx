"use client";

import { useState } from "react";
import {
  Alert, Badge, Button, Card, FormField, HStack, Input, Select, Table, Tbody, Td, Text, Th, Thead, Tr, VStack,
} from "@/components/ui";
import { Page, QueryGate, SectionHeading, StatCard } from "@/components/shell";
import { IconArrowDownRight, IconArrowUpRight, IconChart } from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { useAnimals, useCreateTransaction, useFarms, useTransactions } from "@/lib/hooks";
import { isoToday } from "@/lib/dates";
import type { TransactionType } from "@/lib/types";

const TX_TONE = { purchase: "neutral", sale: "success" } as const;

export function TransactionsScreen() {
  const { t, formatCurrency, formatDate } = useI18n();
  const transactionsQ = useTransactions();
  const animalsQ = useAnimals();
  const farmsQ = useFarms();
  const transactions = transactionsQ.data ?? [];
  const animals = animalsQ.data ?? [];
  const farms = farmsQ.data ?? [];
  const createTx = useCreateTransaction();
  const animalById = new Map(animals.map((a) => [a.id, a]));
  const farmById = new Map(farms.map((f) => [f.id, f]));

  const [typeFilter, setTypeFilter] = useState("");
  const [farmFilter, setFarmFilter] = useState("");

  const txs = [...transactions]
    .filter((tx) => !typeFilter || tx.type === typeFilter)
    .filter((tx) => !farmFilter || animalById.get(tx.animalId)?.farmId === farmFilter)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const totalPurchases = transactions.filter((x) => x.type === "purchase").reduce((s, x) => s + x.price, 0);
  const totalSales = transactions.filter((x) => x.type === "sale").reduce((s, x) => s + x.price, 0);
  const grossMargin = totalSales - totalPurchases;

  const marginFor = (animalId: string) => {
    const purchase = transactions.find((x) => x.animalId === animalId && x.type === "purchase");
    const sale = transactions.find((x) => x.animalId === animalId && x.type === "sale");
    return purchase && sale ? sale.price - purchase.price : null;
  };

  // form
  const [animalId, setAnimalId] = useState("");
  const [type, setType] = useState<TransactionType>("sale");
  const [price, setPrice] = useState("");
  const [date, setDate] = useState(isoToday());

  const save = async () => {
    if (!animalId || !price) return;
    try {
      await createTx.mutateAsync({ animalId, type, date, price: Number(price) });
      setAnimalId("");
      setPrice("");
    } catch {
      // surfaced via mutation.isError
    }
  };

  return (
    <Page title={t("transactions.title")} subtitle={t("transactions.subtitle")}>
      <QueryGate queries={[transactionsQ, animalsQ, farmsQ]}>
      <div className="cms-grid-3">
        <StatCard label={t("transactions.totalPurchases")} value={formatCurrency(totalPurchases)} tone="danger" icon={<IconArrowDownRight size={18} />} />
        <StatCard label={t("transactions.totalSales")} value={formatCurrency(totalSales)} tone="success" icon={<IconArrowUpRight size={18} />} />
        <StatCard label={t("transactions.grossMargin")} value={formatCurrency(grossMargin)} tone={grossMargin >= 0 ? "success" : "danger"} icon={<IconChart size={18} />} />
      </div>

      <Card variant="outline" padding="md" style={{ margin: "var(--bds-space-5) 0" }}>
        <HStack gap={3} wrap>
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("transactions.allTypes")}</option>
            {(["purchase", "sale"] as const).map((x) => (
              <option key={x} value={x}>{t(`enums.txType.${x}`)}</option>
            ))}
          </Select>
          <Select value={farmFilter} onChange={(e) => setFarmFilter(e.target.value)} style={{ flex: "1 1 150px", minWidth: 140 }}>
            <option value="">{t("animals.allFarms")}</option>
            {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </Select>
        </HStack>
      </Card>

      <div className="cms-form-2col">
        <Card variant="outline" padding="none">
          <Table>
            <Thead>
              <Tr>
                <Th>{t("transactions.colDate")}</Th>
                <Th>{t("transactions.colAnimal")}</Th>
                <Th className="cms-hide-sm">{t("transactions.colFarm")}</Th>
                <Th>{t("transactions.colType")}</Th>
                <Th>{t("transactions.colPrice")}</Th>
                <Th>{t("transactions.colMargin")}</Th>
              </Tr>
            </Thead>
            <Tbody>
              {txs.map((tx) => {
                const animal = animalById.get(tx.animalId);
                const margin = tx.type === "sale" ? marginFor(tx.animalId) : null;
                return (
                  <Tr key={tx.id}>
                    <Td>{formatDate(tx.date)}</Td>
                    <Td><Text weight="semibold" size="sm">{animal?.tag}</Text></Td>
                    <Td className="cms-hide-sm">{animal ? farmById.get(animal.farmId)?.name : ""}</Td>
                    <Td><Badge tone={TX_TONE[tx.type]} variant="soft">{t(`enums.txType.${tx.type}`)}</Badge></Td>
                    <Td>{formatCurrency(tx.price)}</Td>
                    <Td>
                      {margin !== null ? (
                        <Text tone={margin >= 0 ? "success" : "danger"} weight="medium">{formatCurrency(margin)}</Text>
                      ) : (
                        <Text tone="subtle">{t("app.none")}</Text>
                      )}
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        </Card>

        <Card variant="outline" padding="lg">
          <SectionHeading title={t("transactions.registerTx")} />
          <VStack gap={4}>
            <FormField label={t("transactions.animal")} isRequired>
              <Select value={animalId} onChange={(e) => setAnimalId(e.target.value)}>
                <option value="">{t("transactions.chooseAnimal")}</option>
                {animals.map((a) => <option key={a.id} value={a.id}>{a.tag}</option>)}
              </Select>
            </FormField>
            <FormField label={t("transactions.type")} isRequired>
              <Select value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
                {(["purchase", "sale"] as const).map((x) => (
                  <option key={x} value={x}>{t(`enums.txType.${x}`)}</option>
                ))}
              </Select>
            </FormField>
            <FormField label={t("transactions.price")} isRequired>
              <Input leftElement="$" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
            </FormField>
            <FormField label={t("transactions.date")} isRequired>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </FormField>
            {createTx.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
            <Button color="primary" variant="solid" fullWidth disabled={createTx.isPending} onClick={save}>
              {t("transactions.save")}
            </Button>
          </VStack>
        </Card>
      </div>
      </QueryGate>
    </Page>
  );
}
