# 05 — Architecture Technique (Mizani)

## 1. Philosophie d'Ingénierie
Repartir **proprement à votre nom** en conservant ce qui était techniquement brillant dans le prototype analysé (arithmétique entière en centimes MAD, idempotence SHA-256, fingerprinting de transactions, cascade de catégorisation kNN + LLM, mathématiques de ventilation cash), tout en adoptant une **stack unifiée, ultra-maintenable et prête pour la production SaaS**.

## 2. Stack Recommandée (Alignée sur votre workspace actuel)
- **Frontend & Full-stack :** **Next.js 15 (App Router) + React 19 + TypeScript strict**
  - Permet de livrer dans votre repo actuel sans fragmentation Solid/Vite/oRPC.
  - Rendu SSR rapide + API Routes sécurisées + PWA installable sur mobile.
- **UI & Styling :** **Tailwind CSS + Lucide Icons + Design Tokens Mizani** (`Plus Jakarta Sans` & `IBM Plex Sans Arabic`, light/dark natif).
- **Validation & Contrats :** **Zod** sur toutes les entrées/sorties API et le parsing JSON LLM.
- **Base de Données (Production) :** **PostgreSQL (Supabase / Neon) ou Cloudflare D1 + Drizzle ORM**
  - Toutes les tables incluent `user_id` avec isolation stricte (RLS ou filtrage obligatoire serveur).
- **Stockage Fichiers (Temporaire / Optionnel) :** Chiffré S3/R2 avec **politique de suppression immédiate** en Mode Éphémère (Loi 09-08).
- **Moteur IA Extraction & Catégorisation :**
  - Extraction PDF → texte structuré (multi-banques marocaines FR/AR) + validation Zod.
  - **Couche 1 (0 DH) :** Moteur regex/règles déterministes Maroc (>150 marchands & motifs bancaires locaux).
  - **Couche 2 (Faible coût) :** Cache / kNN sur marchands confirmés par l'utilisateur (`cosine >= 0.82`).
  - **Couche 3 (Fallback) :** Gemini API / Workers AI en JSON mode strict, par lots de 60 marchands max.
- **Tests Automatisés :** **Vitest** sur 100 % des modules mathématiques et parsers (`money`, `reconciliation`, `allocations`, `resteAVivre`, `feesDetector`, `daret`, `fingerprint`).

## 3. Schéma de Données Cœur (Adapté & Étendu pour Mizani)

```sql
-- Comptes bancaires multiples par utilisateur
bank_accounts (id, user_id, bank_code, label, masked_rib, currency, color, created_at)

-- Relevés importés (idempotence SHA-256 + réconciliation)
statements (id, user_id, bank_account_id, file_name, sha256, period_start, period_end,
            opening_balance, closing_balance, diff_centimes, status, ephemeral_deleted_at, created_at)

-- Catégories hiérarchiques FR/DA/AR
categories (id, user_id, slug, name_fr, name_ar, kind, icon, color, monthly_budget_centimes)

-- Marchands normalisés (apprentissage kNN)
merchants (id, user_id, normalized_name, default_category_id, embedding_ref, updated_at)

-- Transactions (montants signés en centimes MAD)
transactions (id, user_id, bank_account_id, statement_id, booking_date, value_date,
              description_raw, description_normalized, merchant_id, amount_centimes,
              type, balance_after_centimes, category_id, category_source, confidence,
              is_recurring, is_fx_dotation, fingerprint UNIQUE)

-- Ventilation des retraits Cash GAB
transaction_allocations (id, user_id, transaction_id, category_id, amount_centimes, note)

-- Daret (Tontines marocaines)
daret_groups (id, user_id, name, monthly_amount_centimes, members_count, my_turn_month,
              start_month, status)
daret_payments (id, user_id, daret_id, month_iso, paid_at, received_payout)

-- Charges fixes pour le calcul du Reste à vivre
fixed_charges (id, user_id, label, amount_centimes, due_day, category_id, active)
```

## 4. Pipeline d'Ingestion & Sécurité (Loi 09-08)

```text
Upload PDF (client)
  ──► Calcul SHA-256 & vérification taille/type MIME (application/pdf uniquement)
  ──► Parsing texte + détection banque (Attijari, CIH, BCP, BOA, SG, CAM, CDM, Barid)
  ──► Extraction structurée JSON (Zod strict) + normalisation montants en centimes MAD
  ──► Réconciliation déterministe : opening + Σ(tx) == closing ?
  ──► Déduplication par fingerprint déterministe
  ──► Catégorisation en cascade (Règles Maroc ──► kNN Utilisateur ──► LLM Fallback)
  ──► Détection Frais bancaires + Abonnements récurrents + Dotation devises
  ──► Si Mode Éphémère actif : DESTRUCTION immédiate du PDF source
  ──► Retour JSON typé au Dashboard Mizani
```

## 5. Sécurité & Conformité
- **Zero bank credentials :** Aucun champ mot de passe bancaire ni scraping.
- **Protection injections :** Validation Zod stricte, requêtes paramétrées uniquement, échappement HTML/XSS (aucun `dangerouslySetInnerHTML`).
- **Headers de sécurité :** CSP stricte, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`.
- **Droit à l'oubli 1 clic :** Endpoint `DELETE /api/account/data` effaçant instantanément relevés, transactions, marchands, Daret et allocations de l'utilisateur.
- **Zéro trace de l'ancien projet :** Aucun identifiant, domaine (`ar7al.dev`), nom (`AttijariFlare`) ou asset Cloudflare repris. 100 % marque **Mizani** à votre nom.

## 6. Architecture de Déploiement V1 (Lean)
- **App & API :** Vercel (ou Docker / Cloudflare Pages) en HTTPS automatique.
- **Paiements Pro (Phase 4) :** CMI / Stripe avec webhooks signés idempotents.
- **Observabilité :** Logs structurés sans aucune donnée bancaire personnelle (masquage PII / libellés).
