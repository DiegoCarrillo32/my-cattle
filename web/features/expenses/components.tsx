"use client";

import { useState } from "react";
import {
  Alert, Badge, Button, Card, FormField, Input, Select, Table, Tbody, Td, Text, Th, Thead, Tr, VStack,
} from "@/components/ui";
import { Page, QueryGate, SectionHeading, StatCard } from "@/components/shell";
import { IconReceipt } from "@/components/icons";
import { useI18n } from "@/lib/i18n";
import { useCreateExpense, useExpenses, useFarms } from "@/lib/hooks";
import { isoToday } from "@/lib/dates";
import type { ExpenseCategory } from "@/lib/types";

const EXPENSE_TONE = { feed: "primary", labor: "warning", veterinary: "danger", other: "neutral" } as const;
const CATEGORIES = ["feed", "labor", "veterinary", "other"] as const;

export function ExpensesScreen() {
  const { t, formatCurrency, formatDate } = useI18n();
  const expensesQ = useExpenses();
  const farmsQ = useFarms();
  const expenses = [...(expensesQ.data ?? [])].sort((a, b) => (a.date < b.date ? 1 : -1));
  const farms = farmsQ.data ?? [];
  const createExpense = useCreateExpense();
  const farmById = new Map(farms.map((f) => [f.id, f]));

  const byCategory: Record<string, number> = {};
  expenses.forEach((e) => { byCategory[e.category] = (byCategory[e.category] || 0) + e.amount; });
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const [farmId, setFarmId] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("feed");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(isoToday());

  const save = async () => {
    if (!farmId || !amount) return;
    try {
      await createExpense.mutateAsync({ farmId, category, amount: Number(amount), date });
      setAmount("");
    } catch {
      // surfaced via mutation.isError
    }
  };

  return (
    <Page title={t("expenses.title")} subtitle={t("expenses.subtitle")}>
      <QueryGate queries={[expensesQ, farmsQ]}>
      <div className="cms-grid-4" style={{ marginBottom: "var(--bds-space-6)" }}>
        {CATEGORIES.map((key) => (
          <StatCard
            key={key}
            label={t(`enums.expenseCategory.${key}`)}
            value={formatCurrency(byCategory[key] || 0)}
            sub={t("expenses.ofTotal", { pct: total ? Math.round(((byCategory[key] || 0) / total) * 100) : 0 })}
            icon={<IconReceipt size={18} />}
          />
        ))}
      </div>

      <div className="cms-form-2col">
        <Card variant="outline" padding="none">
          <Table>
            <Thead>
              <Tr>
                <Th>{t("expenses.colDate")}</Th>
                <Th>{t("expenses.colFarm")}</Th>
                <Th>{t("expenses.colCategory")}</Th>
                <Th>{t("expenses.colAmount")}</Th>
              </Tr>
            </Thead>
            <Tbody>
              {expenses.map((e) => (
                <Tr key={e.id}>
                  <Td>{formatDate(e.date)}</Td>
                  <Td>{farmById.get(e.farmId)?.name}</Td>
                  <Td><Badge tone={EXPENSE_TONE[e.category]} variant="soft">{t(`enums.expenseCategory.${e.category}`)}</Badge></Td>
                  <Td>{formatCurrency(e.amount)}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        </Card>

        <Card variant="outline" padding="lg">
          <SectionHeading title={t("expenses.registerExpense")} />
          <VStack gap={4}>
            <FormField label={t("expenses.farm")} isRequired>
              <Select value={farmId} onChange={(e) => setFarmId(e.target.value)}>
                <option value="">{t("expenses.chooseFarm")}</option>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </Select>
            </FormField>
            <FormField label={t("expenses.category")} isRequired>
              <Select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{t(`enums.expenseCategory.${c}`)}</option>)}
              </Select>
            </FormField>
            <FormField label={t("expenses.amount")} isRequired>
              <Input leftElement="$" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </FormField>
            <FormField label={t("expenses.date")} isRequired>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </FormField>
            {createExpense.isError ? <Alert tone="danger">{t("app.saveError")}</Alert> : null}
            <Button color="primary" variant="solid" fullWidth disabled={createExpense.isPending} onClick={save}>
              {t("expenses.save")}
            </Button>
          </VStack>
        </Card>
      </div>
      </QueryGate>
    </Page>
  );
}
