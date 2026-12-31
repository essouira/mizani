import type { MizaniLang } from "./types";

export const MIZANI_COPY: Record<
  MizaniLang,
  {
    brandSub: string;
    navOverview: string;
    navFees: string;
    navCash: string;
    navDaret: string;
    navLedger: string;
    importBtn: string;
    allBanks: string;
    heroEyebrow: string;
    heroTitle: string;
    heroFormulaPrefix: string;
    dailyBudget: string;
    healthScore: string;
    kpiOut: string;
    kpiFees: string;
    kpiCash: string;
    annualized: string;
    splitNow: string;
    flowTitle: string;
    categoriesTitle: string;
    dotationTitle: string;
    dotationSub: string;
    ecommerce: string;
    travel: string;
    reconciledBadge: string;
    privacyBadge: string;
    feesTitle: string;
    feesSub: string;
    subsTitle: string;
    priceUp: string;
    copyLetter: string;
    copied: string;
    cashTitle: string;
    cashSub: string;
    unallocated: string;
    saveSplit: string;
    daretTitle: string;
    daretSub: string;
    addDaret: string;
    payoutIn: string;
    markPaid: string;
    ledgerTitle: string;
    searchPlaceholder: string;
    ephemeralTitle: string;
    ephemeralDesc: string;
    dropPdf: string;
    simulateSample: string;
  }
> = {
  fr: {
    brandSub: "Pilote financier Maroc",
    navOverview: "Vue Globale",
    navFees: "Frais & Abos",
    navCash: "Cash GAB",
    navDaret: "Daret",
    navLedger: "Transactions",
    importBtn: "Importer PDF",
    allBanks: "Toutes",
    heroEyebrow: "Vrai Reste à vivre — Jusqu'au 30",
    heroTitle: "Chhal baqi liya ?",
    heroFormulaPrefix: "Solde consolidé moins charges fixes et Daret à venir",
    dailyBudget: "Budget / jour",
    healthScore: "Score santé",
    kpiOut: "Sorties totales",
    kpiFees: "Frais bancaires",
    kpiCash: "Cash non ventilé",
    annualized: "Projection / an",
    splitNow: "Ventiler en 3 taps",
    flowTitle: "Flux financiers mensuels",
    categoriesTitle: "Répartition par poste",
    dotationTitle: "Dotations Office des Changes",
    dotationSub: "Suivi automatique de vos paiements en devises",
    ecommerce: "Dotation E-commerce",
    travel: "Dotation Touristique",
    reconciledBadge: "Réconcilié • 0,00 DH d'écart",
    privacyBadge: "Loi 09-08 • Mode Éphémère",
    feesTitle: "Chasseur de Frais Bancaires",
    feesSub: "Chaque commission cachée, regroupée et projetée sur 12 mois",
    subsTitle: "Radar Abonnements Récurrents",
    priceUp: "Hausse détectée",
    copyLetter: "Copier lettre de contestation",
    copied: "Lettre copiée !",
    cashTitle: "Quick-Split Retraits Cash (GAB)",
    cashSub: "Transformez vos retraits en espèces en dépenses claires en 3 secondes",
    unallocated: "Non justifié",
    saveSplit: "Valider la ventilation",
    daretTitle: "Module Daret (Tontines)",
    daretSub: "Vos cotisations mensuelles intégrées au Reste à vivre",
    addDaret: "Nouvelle Daret",
    payoutIn: "Réception cagnotte",
    markPaid: "+1 mois payé",
    ledgerTitle: "Grand Livre Intelligent",
    searchPlaceholder: "Rechercher Marjane, Glovo, frais, GAB...",
    ephemeralTitle: "Mode Éphémère (Loi 09-08)",
    ephemeralDesc: "Le PDF est analysé puis détruit immédiatement. Zéro mot de passe bancaire.",
    dropPdf: "Déposez un relevé CSV / PDF marocain ici",
    simulateSample: "Tester avec un relevé simulé (CIH Bank)",
  },
  da: {
    brandSub: "Floussek mratbin",
    navOverview: "Nazra 3amma",
    navFees: "Frais & Abos",
    navCash: "Cash GAB",
    navDaret: "Daret",
    navLedger: "L'historique",
    importBtn: "Importi PDF",
    allBanks: "Koulchi",
    heroEyebrow: "Chhal baqi lik bessah — Htal 30",
    heroTitle: "Chhal baqi liya ?",
    heroFormulaPrefix: "Solde kamel naqes l'charges o Daret li jaya",
    dailyBudget: "Mizaniya / nhar",
    healthScore: "Saha d'flouss",
    kpiOut: "Li khrej",
    kpiFees: "Frais d'la banque",
    kpiCash: "Cash m'khrej bla tafssil",
    annualized: "F'l'3am kamel",
    splitNow: "Qssmo f'3 taps",
    flowTitle: "Dakhoul o Khrouj f'chhor",
    categoriesTitle: "Fin mchaw floussek",
    dotationTitle: "Dotation E-commerce / Safar",
    dotationSub: "Suivi automatique dyal l'achats b'l'devise",
    ecommerce: "Dotation E-commerce",
    travel: "Dotation Safar",
    reconciledBadge: "M'riguel • 0,00 DH farq",
    privacyBadge: "Khosoussiya • Loi 09-08",
    feesTitle: "Frais d'la banque li m'khabbyin",
    feesSub: "Koulchi l'commissions mjou3in o m'hsoubin f'l'3am",
    subsTitle: "Abonnements li kayt3awdo",
    priceUp: "Zado f'taman",
    copyLetter: "Copier l'message d'i3tirad",
    copied: "T'copia !",
    cashTitle: "Fin mchat l'cash dyal GAB ?",
    cashSub: "Ferraq flouss l'GAB f'3 tawani bach t3ref fin mchat",
    unallocated: "Baqi ma m'qssamch",
    saveSplit: "Sajjel taqssim",
    daretTitle: "Daret dyalek",
    daretSub: "Taba3 l'chhor li khallassti o l'tour dyalek",
    addDaret: "Zid Daret",
    payoutIn: "N'wba dyalek",
    markPaid: "+1 chhar mkhallas",
    ledgerTitle: "Koulchi l'opérations",
    searchPlaceholder: "Qelleb 3la Marjane, Glovo, frais, GAB...",
    ephemeralTitle: "Mode Éphémère (Amn kamel)",
    ephemeralDesc: "L'fichier kayt'msa7 men ba3d l'tahlil. Bla code d'la banque.",
    dropPdf: "Hett relevé CSV / PDF dyal la banque hna",
    simulateSample: "Jarreb b'relevé CIH Bank",
  },
  ar: {
    brandSub: "مساعدك المالي الذكي بالمغرب",
    navOverview: "نظرة عامة",
    navFees: "الرسوم والاشتراكات",
    navCash: "السحب النقدي",
    navDaret: "دارت",
    navLedger: "المعاملات",
    importBtn: "استيراد كشف",
    allBanks: "الكل",
    heroEyebrow: "المتبقي الحقيقي للصرف — إلى نهاية الشهر",
    heroTitle: "شحال باقي ليا؟",
    heroFormulaPrefix: "الرصيد الإجمالي ناقص المصاريف الثابتة ودارت القادمة",
    dailyBudget: "الميزانية اليومية",
    healthScore: "مؤشر الصحة",
    kpiOut: "إجمالي المصاريف",
    kpiFees: "الرسوم البنكية",
    kpiCash: "نقد غير مصنف",
    annualized: "التقدير السنوي",
    splitNow: "قسّمه الآن",
    flowTitle: "التدفقات المالية الشهرية",
    categoriesTitle: "توزيع المصاريف",
    dotationTitle: "المخصصات البنكية (مكتب الصرف)",
    dotationSub: "تتبع تلقائي للمدفوعات بالعملة الصعبة",
    ecommerce: "مخصص التجارة الإلكترونية",
    travel: "مخصص السفر",
    reconciledBadge: "متطابق • فرق 0,00 درهم",
    privacyBadge: "حماية المعطيات • القانون 09-08",
    feesTitle: "كاشف الرسوم البنكية",
    feesSub: "كل الاقتطاعات البنكية مع التقدير السنوي الكامل",
    subsTitle: "الاشتراكات الشهرية المتكررة",
    priceUp: "ارتفاع في السعر",
    copyLetter: "نسخ رسالة الاعتراض",
    copied: "تم النسخ!",
    cashTitle: "تقسيم السحب النقدي (GAB)",
    cashSub: "وزّع مصاريفك النقدية في 3 نقرات فقط",
    unallocated: "غير موزّع",
    saveSplit: "حفظ التقسيم",
    daretTitle: "تتبع دارت (الجمعيات)",
    daretSub: "مساهماتك الشهرية محسوبة تلقائياً ضمن المتبقي",
    addDaret: "إضافة دارت",
    payoutIn: "موعد استلامك",
    markPaid: "+1 شهر مدفوع",
    ledgerTitle: "السجل الذكي للمعاملات",
    searchPlaceholder: "ابحث عن مرجان، كلوفو، رسوم، سحب...",
    ephemeralTitle: "الوضع المؤقت الآمن (09-08)",
    ephemeralDesc: "يُحذف الملف مباشرة بعد التحليل. لا نطلب أي كلمة مرور بنكية.",
    dropPdf: "أسقط كشف الحساب البنكي CSV / PDF هنا",
    simulateSample: "تجربة بكشف حساب محاكى (CIH)",
  },
};
