# Guide d'Export - FutureKawa Coffee Management System

## Structure du Projet

```
futurekawa/
├── package.json
├── vite.config.js
├── index.html
└── src/
    ├── app/
    │   ├── App.tsx                     # Point d'entrée de l'application
    │   ├── routes.tsx                  # Configuration React Router
    │   ├── data/
    │   │   └── mockData.ts             # Données mockées (lots, alertes, IoT)
    │   └── components/
    │       ├── Root.tsx                # Layout principal avec Header
    │       ├── Header.tsx              # Navigation principale
    │       ├── Dashboard.tsx           # Vue d'ensemble multi-pays
    │       ├── CountryView.tsx         # Vue détaillée par pays (split-screen)
    │       ├── LotDetail.tsx           # Détails d'un lot spécifique
    │       ├── NotFound.tsx            # Page 404
    │       ├── figma/
    │       │   └── ImageWithFallback.tsx
    │       └── ui/                     # Composants UI (shadcn/ui)
    │           ├── card.tsx
    │           ├── button.tsx
    │           ├── badge.tsx
    │           ├── chart.tsx
    │           ├── table.tsx
    │           └── ... (50+ composants)
    └── styles/
        ├── index.css                   # Import principal
        ├── globals.css                 # Styles globaux
        ├── theme.css                   # Tokens Tailwind v4
        ├── tailwind.css                # Config Tailwind
        └── fonts.css                   # Imports de fonts
```

## Dépendances Principales

### Dependencies
```json
{
  "react": "18.3.1",
  "react-dom": "18.3.1",
  "react-router": "7.13.0",
  "recharts": "2.15.2",
  "lucide-react": "0.487.0",
  "date-fns": "3.6.0",
  "@radix-ui/react-*": "..." // Composants UI primitives
}
```

### DevDependencies
```json
{
  "vite": "6.3.5",
  "@vitejs/plugin-react": "4.7.0",
  "tailwindcss": "4.1.12",
  "@tailwindcss/vite": "4.1.12"
}
```

## Fichiers Essentiels de l'Application

### 1. Données Mockées (`src/app/data/mockData.ts`)
- **Lots de café** : ~30 lots (Brésil, Équateur, Colombie)
- **Alertes** : Conditions hors plage, lots périmés
- **Données IoT** : Historique température/humidité (24h)
- **Conditions idéales** par pays :
  - Brésil: 29°C / 55%
  - Équateur: 31°C / 60%
  - Colombie: 26°C / 80%
  - Tolérance: ±3°C / ±2%

### 2. Routes (`src/app/routes.tsx`)
```
/ → Dashboard (vue d'ensemble)
/country/:countryName → CountryView (vue par pays)
/lot/:id → LotDetail (détails d'un lot)
```

### 3. Composants Principaux

#### **Dashboard.tsx**
- Vue d'ensemble des 3 pays
- KPIs globaux (total lots, alertes actives, stock total)
- Graphiques par pays (température/humidité)
- Liste des alertes critiques

#### **CountryView.tsx** ⭐ Interface Split-Screen
- **Gauche** : Liste des lots (triés FIFO)
- **Droite** : 
  - Graphique combiné temp/humidité (Recharts)
  - Section alertes dédiée
  - Conditions idéales vs actuelles

#### **LotDetail.tsx**
- Informations complètes du lot
- Historique IoT (graphique 24h)
- Statut de conformité

### 4. Composants UI (`src/app/components/ui/`)
Basés sur **shadcn/ui** (Radix UI + Tailwind CSS):
- `card.tsx`, `button.tsx`, `badge.tsx`
- `chart.tsx` (wrapper pour Recharts)
- `table.tsx`, `tabs.tsx`
- `alert.tsx`, `dialog.tsx`
- ... (50+ composants réutilisables)

## Instructions de Recréation

### Étape 1: Créer le projet Vite
```bash
npm create vite@latest futurekawa -- --template react-ts
cd futurekawa
```

### Étape 2: Installer les dépendances
```bash
npm install react-router recharts lucide-react date-fns
npm install @radix-ui/react-accordion @radix-ui/react-alert-dialog # ... (voir package.json)
npm install -D tailwindcss @tailwindcss/vite
```

### Étape 3: Copier les fichiers
1. **Configuration** : `vite.config.js`, `package.json`
2. **Styles** : Tout le dossier `src/styles/`
3. **App** : Tout le dossier `src/app/`
4. **Index** : Créer `index.html` (point d'entrée Vite)

### Étape 4: Lancer le projet
```bash
npm run dev
```

## Fichiers de Configuration Nécessaires

### `vite.config.js`
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### `index.html`
```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>FutureKawa - Gestion des Stocks</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

### `src/main.tsx`
```tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider, createBrowserRouter } from 'react-router'
import routes from './app/routes'
import './styles/index.css'

const router = createBrowserRouter(routes)

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
)
```

## Fonctionnalités Implémentées

✅ Dashboard multi-pays avec KPIs  
✅ Vue par pays (split-screen)  
✅ Graphiques IoT temps réel (Recharts)  
✅ Système d'alertes automatiques  
✅ Tri FIFO des lots  
✅ Détection conditions hors plage  
✅ Détection lots périmés (>365 jours)  
✅ Routing complet (React Router 7)  
✅ Design system cohérent (Tailwind v4)  
✅ Données mockées réalistes  

## Notes Importantes

- **Tailwind CSS v4** : Utilise le nouveau système de tokens dans `theme.css`
- **React Router v7** : Nouvelle API (pas besoin de BrowserRouter wrapper)
- **Recharts** : Graphiques combinés température/humidité
- **Responsive** : Interface adaptée mobile/desktop
- **TypeScript** : Tous les fichiers en `.tsx`

## Prochaines Étapes (Backend)

Pour passer en production, il faudra :
1. Remplacer `mockData.ts` par des appels API réels
2. Intégrer une base de données (PostgreSQL, MongoDB)
3. Connecter les capteurs IoT réels
4. Ajouter authentification/autorisation
5. Déployer sur un serveur

---

**Contact** : Projet développé dans Figma Make  
**Version** : 1.0 (Maquette fonctionnelle)
