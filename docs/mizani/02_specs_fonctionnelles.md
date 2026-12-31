# 02 — Spécifications Fonctionnelles (Mizani)

## 1. Conventions Financières & Invariants Métier (Zéro Erreur)
1. **Stockage monétaire en centimes MAD entiers (`integer`) :** Jamais de `float` pour les montants. Débits négatifs (`-45000` = `-450,00 DH`), crédits positifs (`+1450000` = `+14 500,00 DH`).
2. **Idempotence stricte des imports :**
   - Hash `SHA-256` par fichier PDF (par utilisateur) -> ré-importer le même fichier est bloqué proprement avec un message clair.
   - Empreinte déterministe `fingerprint` par transaction (`date + montant + libellé normalisé + solde après` si présent) -> les relevés dont les dates se chevauchent ne créent **jamais** de doublons.
3. **Réconciliation Mathématique Obligatoire :**
   - Pour chaque relevé extrait : vérifier `openingBalance + sum(transactions.amount) === closingBalance`.
   - Statuts possibles : `uploaded`, `extracting`, `parsed` (écart = 0), `needs_review` (écart != 0 ou confiance faible), `failed`.
4. **Confidentialité Loi 09-08 :**
   - Isolation stricte `userId` sur toutes les requêtes et objets stockés.
   - **Mode Éphémère** activable par défaut : le PDF source est supprimé immédiatement après validation de l'extraction (seules les transactions structurées chiffrées restent).

## 2. Modules Fonctionnels V1

### Module A — Import Multi-Banques & Détection Automatique
- Banques reconnues nativement : **Attijariwafa bank**, **CIH Bank**, **Banque Populaire (BCP)**, **Bank of Africa (BMCE)**, **Société Générale Maroc**, **Crédit Agricole**, **CDM**, **Barid Bank**, plus mode **Générique PDF/CSV**.
- Détection automatique de la banque, de la période (`periodStart` → `periodEnd`), des soldes d'ouverture et de clôture.
- **Mode Démo Instantané (« Essayer sans PDF »)** : charge un jeu de données réaliste de 3 mois (CIH + Attijariwafa, salaire, Marjane, Afriquia, Lydec, Daret, retraits GAB, frais bancaires) pour vivre le « moment Waoh » en 1 clic.

### Module B — Moteur de Catégorisation Hybride Marocain
Cascade déterministe en 3 niveaux (pour vitesse, coût minimal et précision maximale) :
1. **Règles déterministes Maroc (Priorité 1, gratuit) :** Dictionnaire intégré de >150 motifs marocains (`MARJANE`, `CARREFOUR`, `BIM`, `ASWAK`, `AFRIQUIA`, `SHELL`, `TOTAL`, `WINXO`, `LYDEC`, `REDAL`, `AMENDIS`, `ONEE`, `IAM`, `ORANGE`, `INWI`, `ONCF`, `CTM`, `CAREEM`, `INDRIVE`, `GLOVO`, `JUMIA`, `TENUE DE COMPTE`, `COMMISSION`, `AGIOS`, `RETRAIT GAB`, `DOTATION`).
2. **Mémoire kNN vectorielle utilisateur (Priorité 2) :** Si l'utilisateur a déjà corrigé un marchand similaire (`cosine >= 0.82`), la catégorie est réappliquée automatiquement avec `categorySource = "user"` / `"vector"`.
3. **LLM JSON structuré (Priorité 3) :** Fallback par lots (max 60 marchands uniques par appel) avec seuil de confiance minimal `0.30`. En dessous, la ligne part en file **« À vérifier »**.

### Module C — Vrai Reste à Vivre (« Chhal baqi liya ? »)
- Formule :
  `Reste à Vivre = Solde Actuel − (Charges fixes restantes du mois : Loyer + Traite crédit + Factures eau/élec/télécom + Daret non payée + Abonnements récurrents à venir)`
- Affiche également le **Budget quotidien conseillé** jusqu'à la prochaine date de paie (`Reste à vivre / jours restants`).
- Gestion des cas limites : si le solde est négatif ou le reste à vivre < 0, alerte bienveillante Terracotta avec projection de découvert et top 3 postes compressibles.

### Module D — Chasseur de Frais Bancaires & Abonnements Cachés
- Identifie automatiquement : `tenue de compte`, `agios`, `intérêts débiteurs`, `commission retrait hors réseau`, `cotisation carte`, `frais virement`, `timbre fiscal`, `SMS banking`.
- Regroupe par nature et calcule le **Total Annuel Projeté** (ex: *« 118 DH/mois × 12 = 1 416 DH/an »*).
- Détecte les **abonnements récurrents** (même marchand, même montant ±5 %, périodicité mensuelle ~27–33 jours) et signale les hausses de prix ou doublons.

### Module E — Fractionnement Cash GAB (« Quick-Split »)
- Chaque retrait `cash_withdrawal` crée une alerte douce dans le panneau *Cash à ventiler*.
- L'utilisateur peut ventiler le montant (ex: `1 000 DH` → `400 DH Courses`, `250 DH Transport`, `200 DH Café/Resto`, `150 DH Hanout`) en 3 taps avec boutons de raccourcis (`+100`, `+200`, `+500`, `Reste`).
- **Invariant mathématique :** `somme(allocations) <= |montant du retrait|`, chaque part est un entier positif en centimes. Le reliquat non ventilé reste clairement affiché comme *Cash non justifié*.

### Module F — Module Daret (Tontine Marocaine)
- Création d'une Daret : Nom, montant mensuel par part (ex: `2 000 DH`), nombre de participants, rang de tour (mois de réception), statut mensuel (`Payé` / `À payer` / `Reçu`).
- Intégration automatique dans le calcul du **Vrai Reste à Vivre** et notification visuelle du mois où l'utilisateur **reçoit la cagnotte** (*« Tour prévu en Mai : +20 000 DH »*).

### Module G — Tracker Dotation Office des Changes (E-commerce / Touristique)
- Suivi simple des paiements en devises (abonnements SaaS, voyages, achats en ligne étrangers) détectés sur les relevés en regard du plafond annuel (ex: `15 000 DH` dotation e-commerce, `100 000 DH` dotation touristique — seuils configurables par l'utilisateur).

### Module H — Langues & Accessibilité (FR / Darija / AR)
- Sélecteur de langue persistant : **Français**, **Darija (latin)** et **العربية (RTL complet)** avec bascule automatique `dir="rtl"` sur les libellés bancaires (`dir="auto"`).
- Mode clair (**Warm Alabaster**) et mode sombre (**Deep Cedar Obsidian**) respectant `prefers-color-scheme`.
