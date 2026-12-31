import type { BankCode, TransactionType } from "./types";

interface MerchantRule {
  pattern: RegExp;
  merchant: string;
  categoryId: string;
  type: TransactionType;
  isFxDotation?: boolean;
  fxType?: "ecommerce" | "travel";
  isRecurring?: boolean;
}

const RULES: MerchantRule[] = [
  // Revenus
  { pattern: /SALAIRE|VIREMENT PAIE|PAIE\b/i, merchant: "Salaire", categoryId: "cat-salary", type: "salary" },
  { pattern: /VIR.*CLIENT|PRESTATION|FACTURE/i, merchant: "Client / Mission", categoryId: "cat-salary", type: "transfer_in" },

  // Courses & Alimentation
  { pattern: /MARJANE/i, merchant: "Marjane", categoryId: "cat-groceries", type: "card_payment" },
  { pattern: /CARREFOUR/i, merchant: "Carrefour Market", categoryId: "cat-groceries", type: "card_payment" },
  { pattern: /ASWAK\s*ASSALAM/i, merchant: "Aswak Assalam", categoryId: "cat-groceries", type: "card_payment" },
  { pattern: /\bBIM\b/i, merchant: "BIM", categoryId: "cat-groceries", type: "card_payment" },
  { pattern: /KAZYON|ACIMA/i, merchant: "Kazyon / Acima", categoryId: "cat-groceries", type: "card_payment" },

  // Carburant & Transport
  { pattern: /AFRIQUIA/i, merchant: "Afriquia", categoryId: "cat-transport", type: "card_payment" },
  { pattern: /SHELL|VIVO/i, merchant: "Shell", categoryId: "cat-transport", type: "card_payment" },
  { pattern: /TOTALENERGIES|TOTAL\b/i, merchant: "TotalEnergies", categoryId: "cat-transport", type: "card_payment" },
  { pattern: /WINXO/i, merchant: "Winxo", categoryId: "cat-transport", type: "card_payment" },
  { pattern: /ONCF|AL\s*BORAQ/i, merchant: "ONCF / Al Boraq", categoryId: "cat-transport", type: "card_payment" },
  { pattern: /\bCTM\b/i, merchant: "CTM", categoryId: "cat-transport", type: "card_payment" },
  { pattern: /CAREEM|INDRIVE|HEETCH/i, merchant: "VTC / Taxi", categoryId: "cat-transport", type: "card_payment" },
  { pattern: /ADM\s|AUTOROUTE|JAWAZ/i, merchant: "Jawaz Autoroutes", categoryId: "cat-transport", type: "card_payment" },

  // Factures & Télécoms
  { pattern: /LYDEC/i, merchant: "Lydec", categoryId: "cat-utilities", type: "direct_debit", isRecurring: true },
  { pattern: /REDAL/i, merchant: "Redal", categoryId: "cat-utilities", type: "direct_debit", isRecurring: true },
  { pattern: /AMENDIS|ONEE/i, merchant: "ONEE / Amendis", categoryId: "cat-utilities", type: "direct_debit", isRecurring: true },
  { pattern: /IAM|MAROC\s*TELECOM/i, merchant: "Maroc Telecom", categoryId: "cat-utilities", type: "direct_debit", isRecurring: true },
  { pattern: /ORANGE\s*MAROC|ORANGE\b/i, merchant: "Orange Maroc", categoryId: "cat-utilities", type: "direct_debit", isRecurring: true },
  { pattern: /INWI/i, merchant: "inwi", categoryId: "cat-utilities", type: "direct_debit", isRecurring: true },

  // Restauration & Sorties
  { pattern: /GLOVO/i, merchant: "Glovo", categoryId: "cat-dining", type: "card_payment" },
  { pattern: /STARBUCKS|PAUL\b|ESPRESSO|CAFE\b/i, merchant: "Café & Brunch", categoryId: "cat-dining", type: "card_payment" },
  { pattern: /MCDO|KFC|BURGER|TACOS|PIZZA/i, merchant: "Restaurant", categoryId: "cat-dining", type: "card_payment" },

  // Abonnements & Dotation e-commerce
  { pattern: /NETFLIX/i, merchant: "Netflix", categoryId: "cat-subs", type: "fx_payment", isRecurring: true, isFxDotation: true, fxType: "ecommerce" },
  { pattern: /SPOTIFY/i, merchant: "Spotify", categoryId: "cat-subs", type: "fx_payment", isRecurring: true, isFxDotation: true, fxType: "ecommerce" },
  { pattern: /APPLE\.COM|ICLOUD|GOOGLE\s*\*|OPENAI|CHATGPT|CLAUDE/i, merchant: "Service Cloud / IA", categoryId: "cat-subs", type: "fx_payment", isRecurring: true, isFxDotation: true, fxType: "ecommerce" },
  { pattern: /BOOKING|AIRBNB|RAM\b|ROYAL\s*AIR/i, merchant: "Voyage / Billet", categoryId: "cat-shopping", type: "fx_payment", isFxDotation: true, fxType: "travel" },
  { pattern: /CITY\s*CLUB|PASSAGE\s*FITNESS|GYM/i, merchant: "Salle de Sport", categoryId: "cat-subs", type: "direct_debit", isRecurring: true },

  // Shopping
  { pattern: /JUMIA/i, merchant: "Jumia", categoryId: "cat-shopping", type: "card_payment" },
  { pattern: /DECATHLON/i, merchant: "Decathlon", categoryId: "cat-shopping", type: "card_payment" },
  { pattern: /ZARA|LC\s*WAIKIKI|IKEA|ELECTROPLANET/i, merchant: "Shopping / Maison", categoryId: "cat-shopping", type: "card_payment" },

  // Logement & Crédit
  { pattern: /LOYER|BAIL/i, merchant: "Loyer", categoryId: "cat-housing", type: "transfer_out", isRecurring: true },
  { pattern: /ECHEANCE\s*PRET|TRAITE\s*CREDIT|CREDIT\s*IMMO|SALAFIN|WAFA\s*SALAF/i, merchant: "Traite Crédit", categoryId: "cat-housing", type: "direct_debit", isRecurring: true },

  // Cash GAB
  { pattern: /RETRAIT\s*(GAB|DAB|ESPECES|ATM)|CASH\s*WITHDRAW/i, merchant: "Retrait GAB", categoryId: "cat-cash", type: "cash_withdrawal" },

  // Daret & Transferts
  { pattern: /DARET|TONTINE/i, merchant: "Daret", categoryId: "cat-daret", type: "transfer_out", isRecurring: true },

  // Frais bancaires marocains
  {
    pattern: /TENUE\s*DE\s*COMPTE|FRAIS\s*DE\s*TENUE|AGIOS|INTERET\s*DEBITEUR|COMMISSION|COTISATION\s*CARTE|TIMBRE\s*FISCAL|SMS\s*BANKING|FRAIS\s*RETRAIT|FRAIS\s*VIREMENT|PACK\s*BANCAIRE/i,
    merchant: "Frais bancaires",
    categoryId: "cat-fees",
    type: "fee",
  },
];

export function classifyMoroccanDescription(
  raw: string,
  amountCentimes: number,
  userMerchantMap?: Record<string, string>,
): {
  merchant: string;
  categoryId: string;
  type: TransactionType;
  categorySource: "rule" | "user" | "llm";
  confidence: number;
  isRecurring?: boolean;
  isFxDotation?: boolean;
  fxType?: "ecommerce" | "travel";
} {
  const normalized = raw.trim().toUpperCase();

  // Priority 1: User-confirmed merchant override
  if (userMerchantMap) {
    for (const [merchantKey, catId] of Object.entries(userMerchantMap)) {
      if (normalized.includes(merchantKey.toUpperCase())) {
        return {
          merchant: merchantKey,
          categoryId: catId,
          type: amountCentimes > 0 ? "transfer_in" : "card_payment",
          categorySource: "user",
          confidence: 1,
        };
      }
    }
  }

  // Priority 2: Deterministic Moroccan rules
  for (const rule of RULES) {
    if (rule.pattern.test(normalized)) {
      return {
        merchant: rule.merchant,
        categoryId: rule.categoryId,
        type: rule.type,
        categorySource: "rule",
        confidence: 0.96,
        isRecurring: rule.isRecurring,
        isFxDotation: rule.isFxDotation,
        fxType: rule.fxType,
      };
    }
  }

  // Fallback low confidence
  return {
    merchant: raw.split(/\s+/).slice(0, 2).join(" ") || "Opération diverse",
    categoryId: amountCentimes > 0 ? "cat-salary" : "cat-other",
    type: amountCentimes > 0 ? "transfer_in" : "other",
    categorySource: "llm",
    confidence: 0.42,
  };
}

export function detectBankFromFilenameOrText(text: string): Exclude<BankCode, "all"> {
  const up = text.toUpperCase();
  if (/CIH|CREDIT\s*IMMOBILIER|BANKALIK/.test(up)) return "cih";
  if (/BCP|BANQUE\s*POPULAIRE|CHAABI|POCKET\s*BANK/.test(up)) return "bcp";
  if (/BMCE|BANK\s*OF\s*AFRICA|\bBOA\b/.test(up)) return "boa";
  if (/SOCIETE\s*GENERALE|SGMB|\bSG\b/.test(up)) return "sg";
  if (/CREDIT\s*AGRICOLE|\bCAM\b/.test(up)) return "cam";
  return "attijari";
}
