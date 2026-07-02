import type { I18n } from "@/lib/i18n";
import type { RecordEvent } from "@/lib/types";

// Turns a record's summaryKey + raw params into a localized display string.
// raw* params carry canonical values that need locale-aware formatting.
export function renderSummary(i18n: I18n, ev: RecordEvent): string {
  const params: Record<string, string | number> = {};
  for (const [k, v] of Object.entries(ev.summaryParams)) {
    if (k === "rawPrice" || k === "rawAmount") {
      params[k === "rawPrice" ? "price" : "amount"] = i18n.formatCurrency(Number(v));
    } else if (k === "rawResult") {
      params.result = i18n.t(`enums.matingResult.${v}`);
    } else if (k === "rawCategory") {
      params.category = i18n.t(`enums.expenseCategory.${v}`).toLowerCase();
    } else {
      params[k] = v;
    }
  }
  return i18n.t(ev.summaryKey, params);
}
