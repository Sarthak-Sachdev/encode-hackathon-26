const LABELS: Record<string, string> = { saas: "Subscription" };

/** People-facing name for a payee category ("saas" → "Subscription"). */
export const categoryLabel = (category: string) => LABELS[category] ?? category.charAt(0).toUpperCase() + category.slice(1);
