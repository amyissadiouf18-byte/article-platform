# ArticleHub — Plateforme d'articles avec validation

Application Next.js complète avec système de publication d'articles et validation admin.

## 🚀 Installation

```bash
npm install
npm run dev
```
Ouvrez http://localhost:3000

## 🔐 Compte admin par défaut
- Email : admin@platform.com
- Mot de passe : admin123

## ✅ Fonctionnalités

**Auteur (user)**
- Inscription / Connexion
- Créer des articles → soumis en attente de validation
- Voir ses propres articles (tous statuts)
- Modifier ses articles (resoumis pour validation)
- Supprimer ses articles
- Voir les articles approuvés des autres auteurs

**Admin**
- Voir TOUS les articles
- Approuver ou refuser un article
- Lire le contenu complet avant validation
- Supprimer n'importe quel article
- Gérer la liste des utilisateurs avec leurs stats

**Visibilité**
- Article approuvé → visible par tous
- Article en attente/refusé → visible uniquement par l'auteur et l'admin

## 🏗️ Stack
- Next.js 15 (App Router) + TypeScript
- NextAuth v5 (JWT sessions)
- Base de données JSON locale (remplacer par Prisma + PostgreSQL en prod)
- Design éditorial avec Playfair Display + DM Sans
