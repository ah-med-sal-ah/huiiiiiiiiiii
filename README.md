# Inventaire — application d'inventaire par code-barres

**Étudiant :** Nassreddine — L3DSI, ISET Djerba
**Examen :** Examen TP – Atelier Framework Cross Plateforme

Application mobile Expo (React Native + TypeScript) qui permet de scanner un
code-barres ou un QR code, de créer une fiche article et d'enregistrer des
entrées / sorties de stock, même hors ligne.

## Prérequis

- Node.js 20 ou plus récent
- L'application **Expo Go** (SDK 58) sur le téléphone
- Le téléphone et le PC sur le **même réseau Wi-Fi**

## 1. Lancer le backend (json-server)

```bash
cd backend
npm install
npm start
```

Le serveur écoute sur le port **3005** et sur toutes les interfaces
(`--host 0.0.0.0`), pour être joignable depuis le téléphone.

Routes disponibles :

| Méthode | Route                 | Rôle                          |
| ------- | --------------------- | ----------------------------- |
| GET     | `/articles`           | liste des articles            |
| GET     | `/articles/:id`       | un article (id = code)        |
| POST    | `/articles`           | créer un article              |
| PATCH   | `/articles/:id`       | modifier la quantité          |
| POST    | `/mouvements`         | enregistrer une entrée/sortie |

## 2. Lancer le frontend (Expo)

À la racine du projet :

```bash
npm install
npx expo start --lan -c
```

Puis scanner le QR code affiché avec Expo Go (Android) ou l'appareil photo (iOS).

## Adresse de l'API

L'adresse est définie dans `src/config.ts` :

```ts
export const API_URL = 'http://10.186.144.68:3005';
```

`10.186.144.68` est l'adresse IP du PC sur le réseau Wi-Fi local
(commande `ipconfig`, ligne « Adresse IPv4 » de la carte Wi-Fi).
Si le réseau change, il faut mettre à jour cette adresse.

## Vérification TypeScript

```bash
npx tsc --noEmit
```
