# 04 — Identité de Marque & Design System « Mizani » (De Zéro)

> **Rupture totale avec le prototype AttijariFlare :**
> Fini le gris neutre `#f7f7f7`, fini l'orange Cloudflare `#f6821f`, fini le charbon `#262626` et la guilloche générique.
> **Mizani** adopte une esthétique **« Neo-Zellige & Banque Privée Atlas »** : chaleureuse, statutaire, apaisante, résolument marocaine sans jamais tomber dans le cliché.

---

## 1. Identité Verbale & Marque
- **Nom :** **Mizani** (`ميزاني` — *Mon équilibre / Mon budget*)
- **Tagline FR :** *Ton argent marocain, enfin clair.*
- **Tagline Darija :** *Floussek mratbin, b'klouh w'b'souhoula.*
- **Tagline AR :** *فلوسك واضحة، كل درهم في بلاصتو.*
- **Ton de voix :** Bienveillant, direct, zéro culpabilisation, zéro jargon bancaire opaque. On dit **« Reste à vivre réel »** plutôt que *« Solde disponible ajusté net »*.

## 2. Palette de Couleurs (Tokens CSS)

| Rôle | Light Mode *(Warm Alabaster)* | Dark Mode *(Deep Cedar Obsidian)* | Usage |
| :--- | :--- | :--- | :--- |
| **Fond principal (`--bg`)** | `#F6F4EE` | `#0B1210` | Toile apaisante évoquant le papier coton / tadelakt clair |
| **Surface carte (`--surface`)** | `#FFFFFF` | `#121C18` | Cartes, panneaux, modales (bordures ultra-fines) |
| **Surface secondaire (`--surface-2`)** | `#EFECE4` | `#192621` | Inputs, puces, en-têtes de tableau |
| **Texte principal (`--ink`)** | `#13201B` | `#F0F4F2` | Contraste élevé > 12:1 |
| **Texte secondaire (`--ink-muted`)** | `#5B6B64` | `#94A69E` | Sous-titres, métadonnées, légendes |
| **Bordure (`--border`)** | `#E4DFD3` | `#23352E` | Séparateurs discrets |
| **Primaire (`--brand`)** | `#0B5D47` *(Atlas Emerald)* | `#2FB88A` | Boutons CTA, états actifs, hero « Reste à vivre », confiance |
| **Primaire hover (`--brand-dark`)** | `#084736` | `#249B73` | Interactions boutons |
| **Accent (`--gold`)** | `#C4923B` *(Saffron Brass)* | `#E0B25B` | Objectifs d'épargne, Daret, badge Pro, métriques positives premium |
| **Alerte / Débit (`--clay`)** | `#B84A39` *(Marrakech Terracotta)* | `#E27361` | Frais bancaires, dépassements, alertes découvert |
| **Teinte succès (`--emerald-soft`)** | `#E3F3ED` | `#122E24` | Badges « Réconcilié », « Payé », revenus |
| **Teinte or (`--gold-soft`)** | `#FBF2E1` | `#2E2514` | Badges « Daret », « Pro », conseils |
| **Teinte alerte (`--clay-soft`)** | `#FBEBE8` | `#331B18` | Badges « Frais cachés », « À vérifier » |

## 3. Typographie & Chiffres
- **Titres & Interface (Latin) :** `Plus Jakarta Sans` (poids 500, 600, 700, 800) — géométrique, moderne, chaleureuse.
- **Arabe & RTL :** `IBM Plex Sans Arabic` — lisibilité bancaire exemplaire et harmonie de hauteur d'x avec Jakarta Sans.
- **Montants MAD :** Classe utilitaire obligatoire `.tabular-nums` (`font-variant-numeric: tabular-nums lining-nums`), symbole `DH` ou `MAD` toujours attaché sans retour à la ligne (`whitespace-nowrap`).

## 4. Motif Signature : L'Étoile Marocaine à 8 Branches (Rub el Hizb)
- Un logo minimaliste **Mizani** formé de deux carrés entrelacés (étoile géométrique fine) symbolisant **l'équilibre entre entrées et sorties**.
- Utilisé en filigrane ultra-subtil (`opacity: 0.06`) dans la carte hero **Atlas Emerald** (remplace totalement la guilloche d'AttijariFlare).

## 5. Architecture Visuelle & Wireframe Principal

```text
┌────────────────────────────────────────────────────────────────────┐
│  [✦ Mizani]   Vue globale  •  Frais  •  Cash  •  Daret  •  Import │
│                                    [FR|DA|AR] [☀/☾] [+ Importer]  │
├────────────────────────────────────────────────────────────────────┤
│  HERO CARD (Atlas Emerald #0B5D47 + filigrane étoile 8 branches)   │
│  Vrai Reste à vivre (Chhal baqi liya ?)                            │
│  4 820,00 DH                  [192 DH / jour jusqu'au 30]         │
│  Solde 9 450 DH − Fixes restants 4 630 DH (Loyer, Crédit, Daret)  │
├──────────────────────┬─────────────────────┬───────────────────────┤
│  Sorties ce mois     │  Frais & Fuites     │  Cash à ventiler      │
│  6 180,00 DH         │  148,00 DH          │  1 200,00 DH          │
│  -12 % vs mois passé │  ≈ 1 776 DH / an !  │  [Ventiler en 3 taps] │
├──────────────────────┴─────────────────────┴───────────────────────┤
│  [Graphique Flux Mensuels (Entrées vs Sorties)]  │  [Daret Active] │
│  [Barres Catégories (Marjane, Transport, Factures, Cash split)]    │
├────────────────────────────────────────────────────────────────────┤
│  [Chasseur de Frais & Abonnements]  │  [Transactions & Recherche]  │
└────────────────────────────────────────────────────────────────────┘
```

## 6. Règles UX Anti-Slop (Qualité Néo-Banque)
- **Mobile-first strict :** Navigation inférieure à 5 onglets sur mobile (`Accueil`, `Frais`, `Importer`, `Cash`, `Daret`).
- **Zéro surcharge :** Maximum 3 KPIs principaux au-dessus de la ligne de flottaison.
- **Micro-interactions propres :** Transitions fluides `180–240ms cubic-bezier(0.16, 1, 0.3, 1)`, respect strict de `prefers-reduced-motion`.
- **Feedback immédiat :** Toujours afficher la provenance d'un chiffre (`Réconcilié • 0,00 DH d'écart`).
- **Empty states engageants :** Si aucun relevé n'est importé, proposer 2 boutons clairs : **« Déposer mon relevé PDF »** (avec badge *Loi 09-08 — suppression auto*) et **« Explorer la démo »**.
