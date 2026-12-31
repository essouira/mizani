# 03 — Backlog MVP (Mizani) — User Stories & Gherkin

## Priorité 1 — Must Have (MVP V1)

### US-01 : Mode Démo Instantané sans upload
> En tant que **visiteur marocain**, je veux tester Mizani avec des données réalistes marocaines en 1 clic afin de constater la valeur du produit avant de déposer mon vrai relevé.
- **Given** un utilisateur non connecté sur la page d'accueil
- **When** il clique sur **« Voir la démo interactive »**
- **Then** le tableau de bord charge immédiatement 3 mois de données multi-banques fictives (CIH + Attijariwafa), un Reste à vivre calculé, des frais détectés, des retraits cash à ventiler et une Daret active.

### US-02 : Import PDF Multi-Banques avec Mode Éphémère
> En tant qu'**utilisateur**, je veux déposer mon relevé PDF bancaire marocain avec option de suppression immédiate du fichier afin de protéger ma vie privée (Loi 09-08).
- **Given** un utilisateur sur l'écran d'import
- **When** il dépose un relevé PDF valide (et laisse **« Supprimer le PDF après analyse »** activé)
- **Then** le système extrait la banque, la période, les soldes et les lignes en centimes MAD, vérifie la réconciliation mathématique, efface le PDF source, et affiche le résumé d'audit.
- **Given** un fichier déjà importé (même SHA-256)
- **When** l'utilisateur tente de le ré-importer
- **Then** l'import est refusé avec un message explicite sans créer de doublons.

### US-03 : Tableau de bord « Vrai Reste à Vivre »
> En tant que **salarié**, je veux voir dès l'ouverture mon vrai disponible jusqu'à la prochaine paie et mon budget par jour.
- **Given** des transactions et charges fixes présentes pour le mois en cours
- **When** j'ouvre le Dashboard
- **Then** je vois 3 indicateurs principaux au-dessus de la ligne de flottaison : **Reste à vivre réel**, **Dépenses du mois**, **Frais & Fuites détectés**, ainsi que la barre de progression du mois et le budget journalier conseillé.

### US-04 : Chasseur de Frais Bancaires & Abonnements
> En tant que **consommateur**, je veux voir exactement combien ma banque m'a prélevé en frais et quels abonnements se répètent chaque mois.
- **Given** des transactions de type `fee` ou récurrentes
- **When** je consulte la section **Frais & Abonnements**
- **Then** les frais sont regroupés (tenue de compte, agios, commissions, carte) avec une **projection annuelle** et la liste des abonnements détectés avec date du prochain prélèvement estimé.

### US-05 : Quick-Split Cash (Retraits GAB)
> En tant qu'**utilisateur payant souvent en espèces**, je veux répartir un retrait GAB en plusieurs catégories en quelques secondes.
- **Given** un retrait GAB de `-1 000,00 DH`
- **When** j'ajoute `400 DH Courses` et `250 DH Transport`
- **Then** le reliquat non justifié passe immédiatement à `350,00 DH`, et les graphiques de dépenses par catégorie reflètent la ventilation exacte sans double comptage.
- **When** j'essaie d'allouer plus de `1 000,00 DH`
- **Then** la validation bloque la sauvegarde avec une erreur claire.

### US-06 : Suivi Daret (Tontine Marocaine)
> En tant que **participant à une Daret**, je veux suivre mes cotisations mensuelles et voir mon mois de réception.
- **Given** une Daret configurée (`2 000 DH/mois`, 10 parts, tour au mois 5)
- **When** j'ouvre la vue Daret
- **Then** je vois la progression des parts payées, la cagnotte totale (`20 000 DH`), et les mois non encore payés sont déduits de mon Reste à vivre.

### US-07 : Bascule Langue (FR / Darija / AR) & Thème (Clair / Sombre)
> En tant qu'**utilisateur marocain**, je veux utiliser Mizani dans ma langue naturelle et en mode clair ou sombre.
- **Given** l'utilisateur dans la navigation principale
- **When** il choisit `العربية`
- **Then** l'interface passe en `dir="rtl"`, charge la police arabe adaptée et conserve les montants numériques alignés proprement (`tabular-nums`).

---

## Priorité 2 — Should Have (V1.1)
- **US-08 :** Tracker **Dotation e-commerce / touristique** (plafonds annuels configurables).
- **US-09 :** Générateur de **courrier de contestation frais bancaires** (modèle FR/AR copiable en 1 clic).
- **US-10 :** Export propre **CSV / Excel** et rapport **PDF mensuel**.
- **US-11 :** Apprentissage automatique des catégories lors d'une correction utilisateur (règle marchand persistée + kNN).

## Priorité 3 — Could Have (V2)
- **US-12 :** Mode **Duo / Famille** (partage de budgets communs).
- **US-13 :** Prévision saisonnière **Ramadan / Aïd / Rentrée scolaire**.
- **US-14 :** Rappel mensuel WhatsApp/Email le 2 du mois.
- **US-15 :** Paiement abonnement Pro via **CMI / Stripe** + facture PDF.
