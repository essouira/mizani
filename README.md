# Mizani (ميزاني)

Copilote financier personnel multi-banques pensé pour le consommateur marocain.

## Fonctionnalités
- **Multi-banques sans mot de passe bancaire** : Attijariwafa bank, CIH Bank, BCP, Bank of Africa, Société Générale, Crédit Agricole.
- **Vrai Reste à vivre (« Chhal baqi liya ? »)** : solde consolidé moins charges fixes et Daret à venir, avec budget journalier.
- **Chasseur de frais bancaires & abonnements** : regroupement, projection annuelle ×12 et lettre de contestation copiable.
- **Cash Quick-Split (GAB)** : ventilation des retraits espèces sans double comptage.
- **Module Daret (Tontine)** : suivi des cotisations mensuelles et mois de réception de la cagnotte.
- **Tracker Dotations Office des Changes** : E-commerce (15 000 DH) et Touristique (100 000 DH).
- **Import CSV/PDF en Mode Éphémère (Loi 09-08)** : réconciliation mathématique `0,00 DH diff` et suppression du fichier source.
- **Trilingue** : Français, Darija et العربية (RTL), modes sombre et clair.

## Lancer en local

```bash
npm install
npm run dev
# Ouvrir http://localhost:3000
```

## Tests

```bash
npm test
npx tsc --noEmit
```

## Documentation produit & architecture
Voir [`docs/mizani/`](docs/mizani/) : dossier Founder, vision, PMF/Mom Test, spécifications fonctionnelles, backlog MVP, design system et architecture technique.
