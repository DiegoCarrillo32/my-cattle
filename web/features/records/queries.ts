// Hybrid records pattern (§3.3): the DB `record` table is populated by
// triggers for traceability; for display the timeline is hydrated from the
// domain tables so summaries stay i18n keys + params, never stored text.

import type {
  Animal, Birth, Expense, Farm, HealthEvent, Mating, Movement, RecordEvent, Transaction,
} from "@/lib/types";

const HEALTH_SUMMARY_KEY = {
  vaccine: "summary.vaccine",
  deworming: "summary.deworming",
  other: "summary.healthOther",
} as const;

export function buildTimeline(data: {
  farms: Farm[];
  animals: Animal[];
  transactions: Transaction[];
  healthEvents: HealthEvent[];
  movements: Movement[];
  matings: Mating[];
  births: Birth[];
  expenses: Expense[];
}): RecordEvent[] {
  const animal = new Map(data.animals.map((a) => [a.id, a]));
  const farm = new Map(data.farms.map((f) => [f.id, f]));
  const tag = (id: string) => animal.get(id)?.tag ?? id;
  const farmName = (id: string) => farm.get(id)?.name ?? id;

  const events: RecordEvent[] = [];

  for (const t of data.transactions) {
    events.push({
      date: t.date,
      type: "transaction",
      animalId: t.animalId,
      farmId: animal.get(t.animalId)?.farmId ?? null,
      summaryKey: t.type === "purchase" ? "summary.purchase" : "summary.sale",
      summaryParams: { tag: tag(t.animalId), rawPrice: t.price },
    });
  }
  for (const h of data.healthEvents) {
    events.push({
      date: h.date,
      type: "health",
      animalId: h.animalId,
      farmId: animal.get(h.animalId)?.farmId ?? null,
      summaryKey: HEALTH_SUMMARY_KEY[h.type],
      summaryParams: { tag: tag(h.animalId), product: h.product },
    });
  }
  for (const m of data.movements) {
    events.push({
      date: m.date,
      type: "movement",
      animalId: m.animalId,
      farmId: m.toFarmId,
      summaryKey: "summary.movement",
      summaryParams: { tag: tag(m.animalId), from: farmName(m.fromFarmId), to: farmName(m.toFarmId) },
    });
  }
  for (const m of data.matings) {
    events.push({
      date: m.serviceDate,
      type: "mating",
      animalId: m.damId,
      farmId: animal.get(m.damId)?.farmId ?? null,
      summaryKey: m.method === "natural" ? "summary.matingNatural" : "summary.matingAI",
      summaryParams: { tag: tag(m.damId), rawResult: m.result },
    });
  }
  for (const b of data.births) {
    const calf = animal.get(b.animalId);
    const damId = calf?.damId;
    events.push({
      date: b.date,
      type: "birth",
      animalId: b.animalId,
      farmId: b.farmId,
      summaryKey: damId ? "summary.birth" : "summary.birthUnknownDam",
      summaryParams: damId
        ? { tag: tag(b.animalId), damTag: tag(damId) }
        : { tag: tag(b.animalId) },
    });
  }
  // Born animals without an explicit birth row still surface as entries
  const birthAnimalIds = new Set(data.births.map((b) => b.animalId));
  for (const a of data.animals) {
    if (a.origin === "born" && !birthAnimalIds.has(a.id)) {
      events.push({
        date: a.entryDate,
        type: "birth",
        animalId: a.id,
        farmId: a.farmId,
        summaryKey: "summary.birthUnknownDam",
        summaryParams: { tag: a.tag },
      });
    }
  }
  for (const e of data.expenses) {
    events.push({
      date: e.date,
      type: "expense",
      animalId: null,
      farmId: e.farmId,
      summaryKey: "summary.expense",
      summaryParams: { rawCategory: e.category, rawAmount: e.amount, farm: farmName(e.farmId) },
    });
  }

  return events.sort((a, b) => (a.date < b.date ? 1 : -1));
}
