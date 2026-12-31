# 01 — Vision & Concept (Mizani / ميزاني)

## 1. Pitch & Positionnement
**Mizani** est **le copilote financier personnel pensé à 100 % pour le Maroc**. Il transforme n'importe quel relevé bancaire PDF (Attijariwafa, CIH, BCP, Bank of Africa, Société Générale, Crédit Agricole, CDM, Barid Bank) en **clarté financière immédiate** : *vrai reste à vivre (« Chhal baqi liya ? »)*, *audit des frais bancaires cachés*, *suivi du cash GAB*, *gestion de Daret* et *alertes abonnements*.

> **Promesse en une phrase :** *« Dépose ton relevé. En 45 secondes, reprends le contrôle de chaque dirham. »*

## 2. Pourquoi repartir de zéro (vs le prototype AttijariFlare)
| Dimension | Prototype existant (AttijariFlare) | Notre produit **Mizani** |
| :--- | :--- | :--- |
| **Identité & Marque** | Nom lié à Attijari + style orange Cloudflare | Marque propre **Mizani**, identité **Atlas Emerald & Alabaster**, motif étoile 8 branches |
| **Couverture banques** | Mono-banque (Attijariwafa uniquement) | **Multi-banques marocaines** (8 banques + import générique PDF/CSV) |
| **Langue & Ton** | Anglais technique | **Français naturel, Darija chaleureuse (mode toggle) & Arabe RTL** |
| **Fonctionnalités clés** | Extraction basique + graphiques bruts | **Reste à vivre réel**, **Détecteur de frais bancaires**, **Cash Quick-Split**, **Module Daret**, **Tracker Dotation**, **Saisonnalité Ramadan/Aïd** |
| **Architecture & Propriété** | Dépendances personnelles (`ar7al.dev`, Solid OSS) | Architecture moderne 100 % à **votre nom**, prête à monétiser (CMI/Stripe, multi-tenant, Loi 09-08) |

## 3. Analyse Critique : 3 Risques Majeurs & Contournements

### Risque 1 : Méfiance des Marocains à uploader un relevé bancaire
- **Contournement :** Architecture **« Privacy First — Loi 09-08 »** :
  - **Zéro mot de passe bancaire demandé** (contrairement aux agrégateurs intrusifs).
  - Option **« Mode Éphémère »** : extraction en mémoire, **suppression automatique du fichier PDF** immédiatement après parsing (l'utilisateur choisit de garder ou non l'original).
  - Badge de transparence clair et possibilité de **flouter/masquer son nom et son RIB** avant l'upload.

### Risque 2 : Friction de l'import mensuel manuel
- **Contournement :**
  - **Moment Waoh dès le 1er upload** : un relevé annuel ou trimestriel suffit pour déclencher immédiatement le rapport *« Frais payés & fuites »*.
  - Rappel doux le 2 du mois (email / lien WhatsApp direct vers la page d'upload mobile).
  - En V2 : import CSV/PDF en 1 clic par partage natif mobile (« Ouvrir avec Mizani » depuis l'app bancaire).

### Risque 3 : Erreur d'extraction ou mauvaise catégorisation locale
- **Contournement :**
  - **Réconciliation mathématique déterministe** : `Solde d'ouverture + Somme(transactions) == Solde de clôture`. Si l'écart != 0 centime, la ligne ou le relevé est marqué `À vérifier` (jamais de chiffres silencieux faux).
  - **Mémoire marchands marocains hybride** : dictionnaire déterministe pré-chargé (Marjane, Carrefour, BIM, Afriquia, Winxo, Lydec, Redal, IAM, Orange, inwi, ONCF, Glovo, Careem, inDrive...) + apprentissage kNN par utilisateur + fallback LLM JSON strict.

## 4. Client Idéal (ICP)
- **Segment cœur V1 :** Jeune actif / salarié urbain marocain (24–40 ans, revenu 6 000 à 25 000 DH/mois) bancarisé (souvent CIH + Attijariwafa ou BCP), payant en carte + cash GAB, ayant le sentiment de *« ne pas savoir où passe son salaire avant le 20 du mois »*.
- **Segments secondaires :** Freelances / Auto-entrepreneurs marocains (suivi encaissements vs dépenses perso) et MRE (pilotage des dépenses familiales et virements envoyés au Maroc).

## 5. Périmètre MVP V1 (Verrouillé pour livraison rapide)
1. **Import Multi-Banques Universel & Réconciliation Certifiée** (PDF relevés bancaires FR/AR + mode démo interactif immédiat avec fausses données réalistes marocaines pour tester sans upload).
2. **Tableau de bord « Clarté Totale »** : Reste à vivre réel (*Chhal baqi liya ?*), Chasseur de Frais Bancaires & Abonnements, Dépenses par catégorie & Cash GAB non justifié.
3. **Expérience Marocaine Signature** : Fractionnement rapide du Cash (GAB en 3 taps), Suivi **Daret (Tontine)**, **Tracker Dotation e-commerce/touristique**, et préférences **FR / Darija / AR** (Light & Dark).

## 6. Hors Périmètre V1
- Connexion API directe / scraping des mots de passe bancaires (interdit pour préserver la confiance et la légalité).
- Virement bancaire intégré ou exécution de paiement (Mizani est un **copilote de lecture & décision**, pas une banque).
- Trading bourse de Casablanca / crypto.
- Application native iOS/Android compilée (on livre d'abord une **Web App PWA mobile-first** ultra-fluide).
