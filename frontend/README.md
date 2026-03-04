# Frontend FutureKawa

Interface web minimaliste : sélection du pays, liste des lots (FIFO), courbes température/humidité pour un lot, alertes.

## Développement

```bash
npm install
npm run dev
```

Ouvre http://localhost:5173. L’API est proxyfiée vers le backend central (port 4000) via Vite.

Pour appeler un autre backend : `VITE_API_URL=http://localhost:4000 npm run dev`

## Build

```bash
npm run build
```

Sortie dans `dist/`. En production (Docker), le build est servi par le backend central sur le même domaine que l’API.
