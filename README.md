# 🚚 Logistics Master

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-green?style=for-the-badge&logo=supabase)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)

**Logistics Master** est une solution MVP de gestion de tournées logistiques. Elle permet de piloter l'assignation des chauffeurs, de visualiser les missions sur un calendrier et d'analyser les volumes de livraison par secteur.

---

## ✨ Fonctionnalités clés

* 🔐 **Authentification SSR** : Gestion des sessions sécurisée via `@supabase/ssr` et Middleware Next.js.
* 📅 **Planning Interactif** : Calendrier de gestion des commandes (`OrdersCalendar`).
* 📊 **Analytics** : Visualisation des données par quartier avec des graphiques dynamiques (Recharts).
* 🗺️ **Géolocalisation** : Intégration de Google Maps pour le calcul de distances et le géocodage.
* 🤖 **Automatisation** : Création automatique de profils via Triggers PostgreSQL lors de l'inscription.

---

## 🚀 Installation rapide (Bootstrap)

### 1. Clonage et dépendances
```bash
git clone [https://github.com/votre-user/logistics-master.git](https://github.com/votre-user/logistics-master.git)
cd logistics-master
npm install