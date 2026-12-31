import type { MizaniLang } from "./types";

const MONTH_NAMES_FR = [
  "Jan", "Fév", "Mar", "Avr", "Mai", "Juin",
  "Juil", "Août", "Sep", "Oct", "Nov", "Déc",
];

const MONTH_NAMES_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو",
  "يوليوز", "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر",
];

export function formatMad(
  centimes: number,
  options: { signed?: boolean; compact?: boolean; decimals?: boolean } = {},
): string {
  const { signed = false, compact = false, decimals = true } = options;
  const abs = Math.abs(centimes) / 100;
  const sign = centimes < 0 ? "−" : signed && centimes > 0 ? "+" : "";

  if (compact && abs >= 1000) {
    const k = abs / 1000;
    const formatted = k >= 10 ? k.toFixed(0) : k.toFixed(1).replace(".", ",");
    return `${sign}${formatted}k DH`;
  }

  const fixed = decimals ? abs.toFixed(2) : Math.round(abs).toString();
  const [intPart, decPart] = fixed.split(".");
  const spacedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, "\u202F");
  return decPart !== undefined
    ? `${sign}${spacedInt},${decPart} DH`
    : `${sign}${spacedInt} DH`;
}

export function formatMonthShort(monthIso: string, lang: MizaniLang = "fr"): string {
  const [y, m] = monthIso.split("-").map(Number);
  if (!y || !m || m < 1 || m > 12) return monthIso;
  const names = lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_FR;
  return `${names[m - 1]} ${String(y).slice(2)}`;
}

export function formatDayMonth(dateIso: string, lang: MizaniLang = "fr"): string {
  const [, m, d] = dateIso.split("-").map(Number);
  if (!m || !d) return dateIso;
  const names = lang === "ar" ? MONTH_NAMES_AR : MONTH_NAMES_FR;
  return `${d} ${names[m - 1]}`;
}

export function categoryLabel(
  cat: { nameFr: string; nameDa: string; nameAr: string } | undefined,
  lang: MizaniLang,
): string {
  if (!cat) return lang === "ar" ? "غير مصنف" : lang === "da" ? "Bila tasnif" : "Non classé";
  if (lang === "ar") return cat.nameAr;
  if (lang === "da") return cat.nameDa;
  return cat.nameFr;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
