# Mizani (ميزاني) — Dossier Founder : Board, Concurrents, Offre & CFO

> **Origine & Transformation :** Ce projet repart d'une feuille blanche à votre nom en s'inspirant techniquement de l'architecture d'extraction PDF / catégorisation IA (initialement mono-banque sur un prototype open source), pour la transformer en une **application grand public marocaine complète, multi-banques, bilingue FR/AR/Darija et 100 % propriétaire** sous la marque **Mizani**.

---

## 1. Fiche Idée (`idea.md`)

- **Ce que c'est :** L'assistant financier personnel des Marocains qui transforme n'importe quel relevé bancaire PDF (Attijariwafa, CIH, BCP, Bank of Africa, Société Générale, Crédit Agricole, CDM, Barid Bank, Cash Plus) en un tableau de bord clair : **Vrai Reste à Vivre (« Chhal baqi liya ? »)**, **chasse aux frais bancaires cachés**, **gestion du cash (retraits GAB)**, **suivi Daret / Crédits** et **alertes abonnements**.
- **Pour qui :** Jeunes actifs, salariés, freelances/auto-entrepreneurs et ménages multi-bancarisés au Maroc (22–45 ans, Casablanca, Rabat, Tanger, Marrakech, Agadir) et MRE qui gèrent un compte local.
- **Ce qu'on vend & à quel prix :** Freemium grand public — **Gratuit** (1 banque, 1 relevé/mois, Reste à vivre + audit des frais), **Mizani Pro à 29 DH TTC/mois (ou 249 DH/an)** (multi-banques illimité, historique 24 mois, budgets intelligents, Daret, alertes Ramadan/Aïd, export Excel), **Mizani Duo / Famille à 49 DH TTC/mois**.
- **Où et comment :** Web app mobile-first (PWA) accessible sur iOS/Android sans friction d'App Store en V1, puis App Store/Play Store en V2. Acquisition virale via un **« Audit Gratuit de Frais Bancaires sur 1 relevé »** partagé sur TikTok/Reels/WhatsApp.
- **Contraintes :** Zéro connexion directe aux identifiants bancaires (respect strict **Loi 09-08 / CNDP**, absence d'Open Banking officiel Bank Al-Maghrib). Suppression instantanée du PDF source possible en 1 clic.

---

## 2. Comité de Direction (`founder-board` — 3 Lentilles)

### Lentille Offre (Framework *Value Equation*)
- **Score : 8 / 10 | Vote : FUND IF**
- **Points forts :** La promesse *« Découvre combien ta banque t'a vraiment pris cette année et combien il te reste vraiment jusqu'au 30 »* crée un **résultat immédiat, chiffré et émotionnel** en moins de 60 secondes (effort quasi nul : juste déposer un PDF).
- **3 risques majeurs :**
  1. Les utilisateurs refusent de payer un abonnement mensuel récurrent pour une app de budget (fatigue d'abonnement à 29 DH).
  2. Le « moment Waoh » s'arrête si l'extraction échoue sur un relevé CIH ou BCP mal formaté.
  3. Peur de déposer son relevé bancaire (confiance & confidentialité).
- **Condition :** Offrir un **rapport choc gratuit en 1 upload** (Frais bancaires + Total retraits cash + Top 3 dépenses fuites) et prévoir un **pass annuel accessible (199–249 DH/an)** ou un **achat unique « Bilan Annuel » (49 DH)**.

### Lentille Monopole (Framework *Zero to One*)
- **Score : 7,5 / 10 | Vote : FUND IF**
- **Points forts :** Les géants européens (Linxo, Bankin', Revolut) ne peuvent pas se connecter aux banques marocaines faute de DSP2/Open Banking local. Mizani possède un **double moat local** : (1) base d'apprentissage marchands marocains (Marjane, BIM, Hanout, Afriquia, Lydec, Redal, IAM, inwi, ONCF, Glovo...) et (2) culture financière marocaine (**Daret**, **retraits cash fractionnés**, **dotation e-commerce/touristique Office des Changes**, **saisonnalité Ramadan/Aïd**).
- **3 risques majeurs :**
  1. Si Bank Al-Maghrib lance l'Open Banking demain, les banques tenteront de bloquer les apps indépendantes.
  2. Faible barrière technique si on reste sur un simple « parseur PDF -> LLM ».
  3. Risque de dispersion entre B2C (salariés) et B2B (auto-entrepreneurs/TPE).
- **Condition :** Verrouiller l'effet réseau de données anonymisées (dictionnaire marchands marocains + benchmarks moyens de frais bancaires par banque marocaine : *« Tu paies 2,4× plus de frais que la moyenne chez ta banque »*).

### Lentille Produit (Framework *Product Craft*)
- **Score : 8,5 / 10 | Vote : FUND**
- **Points forts :** Passer d'une interface « outil dev orange » à une **expérience néo-banque marocaine haut de gamme** (Émeraude Atlas, Alabaster chaud, typographie nette, FR/Darija/AR natif) répond au vrai manque : les apps bancaires locales sont utilitaires, parfois lentes et jamais analytiques.
- **3 risques majeurs :**
  1. Surcharger l'écran d'accueil de graphiques comptables incompréhensibles.
  2. La friction de l'upload mensuel PDF (si l'utilisateur oublie d'importer chaque mois, il décroche).
  3. Un support arabe/RTL bâclé qui brise la crédibilité.
- **Condition :** **3 chiffres maximum** au-dessus de la ligne de flottaison : *Reste à vivre réel*, *Sorties ce mois*, *Frais & Fuites détectés*. Mettre en place un **rappel WhatsApp/Email intelligent le 2 du mois** pour déposer le nouveau relevé en 1 clic.

### Verdict du Chair
- **Vote global : 1 FUND, 2 FUND IF | Moyenne : 8,0 / 10**
- **La version la plus forte du produit :** Ne vendez pas un « tracker de budget Excel amélioré ». Vendez **un bouclier financier personnel marocain** : *« Importe ton relevé. En 45 secondes, Mizani te montre ton vrai reste à vivre, tes frais bancaires cachés, et où part ton cash. »*

---

## 3. Carte Concurrentielle & Gap Stratégique (`founder-competitors`)

| Acteur | Catégorie | Force | Faiblesse / Plainte client | Prix |
| :--- | :--- | :--- | :--- | :--- |
| **CIH Mobile / Attijari Mobile / Pocket Bank** | Apps bancaires natives | Solde temps réel, virements, gestion carte | Mono-banque, pas d'analyse budgétaire avancée, pas de vue consolidée, pas de Daret/cash split | Gratuit (inclus) |
| **Linxo / Bankin' / YNAB** | Agrégateurs EU/US | UX mature, automatisation Open Banking | **Inutilisables avec les banques marocaines**, devise MAD mal gérée, aucune notion locale | 40–100 DH/mois |
| **Cash Plus / Orange Money / inwi money** | M-Wallets Maroc | MarocPay, sans frais marchands, réseau physique | Gèrent le wallet, pas l'analyse globale du compte bancaire principal | Variable |
| **AttijariFlare (référence zip)** | Prototype OSS dev | Pipeline IA propre (PDF → kNN → split cash) | **1 seule banque (Attijariwafa)**, UI clone Cloudflare orange, pas de français/darija, pas de Daret ni frais ni Reste à vivre, orienté dev | Gratuit OSS |
| **Monavio / Excel** | Import manuel / local | Multi-banques MAD | UX fonctionnelle basique ou chronophage, faible facteur « Waoh » et zéro boucle d'habitude | Gratuit / Freemium |

### Le Gap que Mizani possède
> **Le seul tableau de bord financier multi-banques marocain qui allie la beauté d'une néo-banque moderne (façon Copilot/Revolut), la confidentialité sans mot de passe bancaire (import PDF sécurisé), et l'ADN 100 % marocain (Cash split, Daret, Frais cachés, Dotation, Ramadan/Aïd).**

---

## 4. Architecture de l'Offre & Pricing (`founder-pricing` & `founder-offer`)

- **Aimant d'acquisition (Gratuit, sans CB) :** **« Audit Flash de ton Relevé »** — upload d'1 relevé PDF (toutes banques) -> score de santé financière `/100`, total des frais bancaires payés, top 3 dépenses, et vrai reste à vivre estimé.
- **Mizani Free (0 DH) :** 1 banque, 1 relevé/mois, catégorisation IA, reste à vivre, audit frais.
- **Mizani Pro (29 DH TTC/mois ou 249 DH/an — -28 %) :** Multi-banques illimité, historique illimité, fractionnement Cash rapide, module **Daret (tontine)**, **Tracker Dotation e-commerce/touristique**, détection doublons & hausses d'abonnements, prévision Ramadan/Aïd, export PDF/Excel.
- **Mizani Duo / Famille (49 DH TTC/mois) :** 2 à 4 membres (couple / foyer), budgets communs (courses, loyer, école) + comptes privés séparés.
- **Bonus honnête inclus en lancement :** *« Kit de Négociation Bancaire Maroc »* (modèles de courriers FR/AR prêts à envoyer à son conseiller pour réclamer le remboursement de frais injustifiés ou renégocier sa tenue de compte).
- **Garantie :** Satisfaction 14 jours ou remboursé + **Promesse Zéro Donnée Vendue** (suppression complète de toutes vos données en 1 clic).

---

## 5. Économie Unitaire & CFO (`founder-cfo` — Estimation prudente)

> *Note : Chiffres estimatifs en phase de cadrage à valider avec un comptable et les coûts API réels en production. Prix HT/TTC aligné marché B2C Maroc.*

- **Unité analysée :** 1 abonné **Mizani Pro** mensuel (moyenne pondérée mensuel/annuel = **23,50 DH HT/mois**).
- **Coût variable par abonné actif / mois :**
  - Extraction PDF + Embeddings + Catégorisation IA (2 relevés/mois en moyenne grâce au cache kNN marchands) : ~**1,20 DH**
  - Stockage objet + base de données + bande passante (mutualisé) : ~**0,60 DH**
  - Frais de paiement (CMI / Stripe / virement annualisé ~2,5 % + amortissement) : ~**0,90 DH**
  - **Coût variable total : ~2,70 DH / abonné / mois**
- **Marge sur coût variable (Contribution) :** `23,50 − 2,70 =` **20,80 DH / mois (88,5 %)**.
- **Coûts fixes mensuels (V1 lean founder) :**
  - Infra cloud de base (Workers/Vercel/DB/Domaine/Email) : **450 DH / mois**
  - Outils productivité & monitoring : **250 DH / mois**
  - Budget marketing organique / micro-influenceurs TikTok-Reels Maroc : **2 500 DH / mois**
  - **Total fixe mensuel V1 : 3 200 DH / mois**
- **Point mort (Break-even) :** `3 200 / 20,80 =` **154 abonnés Pro payants**.
- **Scénario Année 1 (Cible réaliste) :**
  - À 500 abonnés Pro (taux conversion 6 % sur ~8 300 utilisateurs gratuits) : **11 750 DH MRR** (141 000 DH ARR), marge opérationnelle nette ~**7 200 DH/mois** avant rémunération fondateur.
  - À 2 000 abonnés Pro : **47 000 DH MRR** (**564 000 DH ARR**).
- **Sensibilité (What-if) :** Même si les coûts IA doublent (`2,40 DH/user`), la marge brute reste supérieure à **83 %**. La vraie variable critique est le **coût d'acquisition client (CAC)** — d'où le choix stratégique de l'**Audit Flash Frais Bancaires partageable**.
