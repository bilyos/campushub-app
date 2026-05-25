# CampusHub

> **Mini ERP universitaire moderne pour les universités africaines.**
> Une plateforme SaaS premium pour gérer étudiants, notes, absences, emploi du temps, paiements et communications — construite avec Vue 3, TypeScript et Supabase.

![Stack](https://img.shields.io/badge/Vue-3.5-42b883) ![Stack](https://img.shields.io/badge/TypeScript-5.6-3178c6) ![Stack](https://img.shields.io/badge/Tailwind-3.4-06b6d4) ![Stack](https://img.shields.io/badge/Supabase-Postgres-3ecf8e)

---

## Sommaire

- [Aperçu](#aperçu)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Démarrage rapide](#démarrage-rapide)
- [Configuration Supabase](#configuration-supabase)
- [Scripts](#scripts)
- [Structure des dossiers](#structure-des-dossiers)
- [Modules](#modules)
- [Rôles et permissions](#rôles-et-permissions)
- [Mode démo](#mode-démo)
- [Roadmap](#roadmap)

---

## Aperçu

CampusHub est une application SaaS complète conçue comme un mini-ERP pour la gestion d'un établissement universitaire :

- **Tableau de bord** premium avec KPIs, graphiques et activités récentes
- **Gestion des étudiants** (CRUD, recherche, filtres, import/export)
- **Notes & bulletins** avec classement et appréciations automatiques
- **Absences** avec justifications et statistiques
- **Emploi du temps** hebdomadaire visuel
- **Paiements & finance** avec reçus et tableau de bord financier
- **Annonces** et notifications temps réel
- **Paramètres** complets (profil, sécurité, thème, langue)
- **Mode sombre / clair** persistant
- **Multi-rôles** (super_admin, administration, teacher, student, accountant)

L'identité visuelle est inspirée de Linear, Vercel et Stripe Dashboard : vert premium, espacement parfait, animations subtiles, coins arrondis 2xl.

## Stack technique

### Frontend

| Couche               | Technologie                             |
| -------------------- | --------------------------------------- |
| Framework            | Vue 3 (Composition API) + TypeScript    |
| Build                | Vite 5                                  |
| Routing              | Vue Router 4                            |
| State                | Pinia                                   |
| Server state         | TanStack Query (vue-query)              |
| Forms                | VeeValidate + Zod                       |
| Styling              | Tailwind CSS 3                          |
| UI                   | Radix Vue (shadcn-vue style) + Lucide icons |
| Charts               | ApexCharts (vue3-apexcharts)            |
| Dates                | Day.js                                  |
| Toasts               | vue-sonner                              |
| HTTP                 | Axios (optionnel)                       |
| Utilitaires          | VueUse, class-variance-authority, tailwind-merge |

### Backend

- **Supabase** : Auth (PKCE), PostgreSQL, Realtime, Storage, Edge Functions
- **Row Level Security** activée sur toutes les tables
- **Triggers** : création automatique de profil à l'inscription
- **Views** : moyennes étudiants, KPIs finance

## Architecture

```
campushub/
├── src/
│   ├── api/              # Couche d'accès données (Supabase / mock)
│   ├── assets/           # CSS global, images
│   ├── components/
│   │   ├── ui/           # Primitives (Button, Input, Card, …)
│   │   ├── layout/       # Sidebar, Topbar, MobileSidebar
│   │   └── dashboard/    # Widgets, charts
│   ├── composables/      # useToast, etc.
│   ├── layouts/          # AuthLayout, DashboardLayout
│   ├── lib/              # supabase client, utils, mock data
│   ├── pages/            # Pages par module
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── students/
│   │   ├── grades/
│   │   ├── absences/
│   │   ├── schedules/
│   │   ├── payments/
│   │   ├── announcements/
│   │   └── settings/
│   ├── router/           # Vue Router + guards
│   ├── stores/           # Pinia (auth, ui)
│   └── types/            # Types TypeScript + Database type
├── supabase/
│   ├── schema.sql        # Schéma complet
│   ├── policies.sql      # RLS policies
│   └── seed.sql          # Données de démo
├── tailwind.config.js
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Démarrage rapide

### Prérequis

- Node.js ≥ 18.18
- npm / pnpm / bun
- (optionnel) compte Supabase pour le backend réel

### Installation

```bash
# 1. Cloner ou copier le projet, puis installer les dépendances
cd campushub
npm install

# 2. Configurer l'environnement
cp .env.example .env
# Renseignez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY si vous utilisez Supabase
# Sinon, laissez VITE_ENABLE_MOCK_DATA=true pour utiliser les mocks intégrés

# 3. Lancer le serveur de développement
npm run dev
```

L'app est accessible sur **http://localhost:5173**.

> **Mode démo :** Si `VITE_ENABLE_MOCK_DATA=true` (par défaut), aucune connexion Supabase n'est requise. Connectez-vous avec n'importe quel email/mot de passe pour explorer l'application avec des données mock réalistes.

## Configuration Supabase

1. Créez un projet sur [supabase.com](https://supabase.com).
2. Copiez l'URL et la clé `anon` dans votre `.env` :
   ```
   VITE_SUPABASE_URL=https://xxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGc...
   VITE_ENABLE_MOCK_DATA=false
   ```
3. Dans le **SQL Editor** de Supabase, exécutez dans l'ordre :
   - `supabase/schema.sql`
   - `supabase/policies.sql`
   - `supabase/seed.sql` (optionnel — données de démo)
4. Créez votre premier utilisateur via la page **Auth** de Supabase ou via `/auth/signup`.
5. Pour le promouvoir en `super_admin`, exécutez :
   ```sql
   update public.profiles set role = 'super_admin' where email = 'votre@email.com';
   ```

## Scripts

| Commande           | Description                          |
| ------------------ | ------------------------------------ |
| `npm run dev`      | Serveur de développement (Vite)      |
| `npm run build`    | Build production (TS check + Vite)   |
| `npm run preview`  | Prévisualiser le build               |
| `npm run type-check` | Vérification TypeScript stricte    |

## Modules

| Module        | Statut                  | Fonctionnalités principales                          |
| ------------- | ----------------------- | ---------------------------------------------------- |
| Auth          | ✅ Complet              | Login, signup, reset password, multi-rôles           |
| Dashboard     | ✅ Complet              | KPIs, charts (revenus, distribution), activités     |
| Étudiants     | ✅ Complet              | CRUD, recherche, filtres, pagination, détails       |
| Notes         | ✅ Complet              | Classement, appréciations auto, export PDF (UI)      |
| Absences      | ✅ Complet              | Marquage, justifications, statistiques               |
| Emploi du temps | ✅ Complet            | Vue semaine, conflits, salles                        |
| Paiements     | ✅ Complet              | KPIs, filtres, reçus, charts                         |
| Annonces      | ✅ Complet              | Création modale, audiences, priorités                |
| Paramètres    | ✅ Complet              | Profil, sécurité, apparence, langue, organisation    |

## Rôles et permissions

| Rôle             | Capacités                                              |
| ---------------- | ------------------------------------------------------ |
| `super_admin`    | Accès total (lecture/écriture sur toutes les tables)   |
| `administration` | Idem super_admin sauf opérations critiques             |
| `teacher`        | Lecture étudiants, écriture notes/absences             |
| `accountant`     | Lecture/écriture sur paiements uniquement              |
| `student`        | Lecture de ses propres données (notes, paiements, etc.) |

Les politiques RLS dans `supabase/policies.sql` enforcent ces règles côté base de données.

## Mode démo

Le mode démo est activé par défaut (`VITE_ENABLE_MOCK_DATA=true`). Il fournit :

- 48 étudiants mock répartis dans 5 classes
- 4 départements et plusieurs cours
- Notes, absences, paiements et annonces réalistes
- Connexion acceptée avec **n'importe quel** email/mot de passe
- Profil par défaut : Aminata Diallo (super_admin)

Idéal pour les démos commerciales et le développement frontend sans Supabase.

## Roadmap

Idées d'évolutions :

- [ ] Import CSV étudiants (avec parsing côté client)
- [ ] Génération PDF des bulletins (jsPDF)
- [ ] Drag-and-drop emploi du temps
- [ ] Mobile money / Wave / Orange Money pour les paiements
- [ ] Realtime Supabase (annonces live)
- [ ] Edge Functions pour calculs lourds (moyennes, classements)
- [ ] Tests E2E (Playwright)
- [ ] Internationalisation complète (i18n)

---

**Développé avec ❤️ pour les universités africaines modernes.**
