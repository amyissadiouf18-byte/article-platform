import { NextResponse } from "next/server";

const spec = {
  openapi: "3.0.3",
  info: {
    title: "ArticleHub API",
    version: "1.0.0",
    description:
      "API REST de la plateforme ArticleHub. Les articles soumis par les auteurs sont validés par un administrateur avant d'être visibles publiquement.\n\n**Authentification** : cette API utilise des sessions JWT via NextAuth. Pour les appels depuis Swagger, connectez-vous d'abord via `POST /api/auth/callback/credentials` et transmettez le cookie de session, ou utilisez un client comme Postman.",
    contact: {
      name: "ArticleHub",
    },
  },
  servers: [
    {
      url: "/api",
      description: "Serveur local (Next.js)",
    },
  ],
  tags: [
    { name: "Auth",     description: "Inscription et connexion" },
    { name: "Articles", description: "Gestion des articles" },
    { name: "Users",    description: "Gestion des utilisateurs (admin)" },
  ],
  components: {
    securitySchemes: {
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "authjs.session-token",
        description: "Cookie de session NextAuth, obtenu après connexion via `/api/auth/callback/credentials`",
      },
    },
    schemas: {
      Article: {
        type: "object",
        properties: {
          id:         { type: "string", example: "abc123xyz" },
          title:      { type: "string", example: "Introduction à Next.js" },
          excerpt:    { type: "string", example: "Un résumé court de l'article." },
          content:    { type: "string", example: "Contenu complet de l'article..." },
          status:     { type: "string", enum: ["pending", "approved", "rejected"], example: "pending" },
          authorId:   { type: "string", example: "user456" },
          authorName: { type: "string", example: "Alice Dupont" },
          createdAt:  { type: "string", format: "date-time", example: "2025-04-10T14:30:00.000Z" },
          updatedAt:  { type: "string", format: "date-time", example: "2025-04-10T14:30:00.000Z" },
        },
        required: ["id", "title", "excerpt", "content", "status", "authorId", "authorName", "createdAt", "updatedAt"],
      },
      ArticleInput: {
        type: "object",
        required: ["title", "excerpt", "content"],
        properties: {
          title:   { type: "string", example: "Mon nouvel article" },
          excerpt: { type: "string", example: "Un résumé accrocheur en 1-2 phrases." },
          content: { type: "string", example: "Le contenu complet de l'article." },
        },
      },
      ArticlePatch: {
        type: "object",
        properties: {
          title:   { type: "string", example: "Titre modifié" },
          excerpt: { type: "string", example: "Extrait modifié" },
          content: { type: "string", example: "Contenu modifié" },
          status: {
            type: "string",
            enum: ["approved", "rejected"],
            description: "Réservé à l'admin : changer le statut de validation",
            example: "approved",
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id:        { type: "string", example: "user456" },
          name:      { type: "string", example: "Alice Dupont" },
          email:     { type: "string", format: "email", example: "alice@example.com" },
          role:      { type: "string", enum: ["user", "admin"], example: "user" },
          createdAt: { type: "string", format: "date-time", example: "2025-01-15T09:00:00.000Z" },
        },
        required: ["id", "name", "email", "role", "createdAt"],
      },
      RegisterInput: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name:     { type: "string", example: "Alice Dupont" },
          email:    { type: "string", format: "email", example: "alice@example.com" },
          password: { type: "string", minLength: 6, example: "motdepasse123" },
        },
      },
      Error: {
        type: "object",
        properties: {
          error: { type: "string", example: "Non autorisé" },
        },
      },
      Success: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
        },
      },
    },
  },

  paths: {
    // ─── AUTH ────────────────────────────────────────────────
    "/auth/register": {
      post: {
        tags: ["Auth"],
        summary: "Créer un compte utilisateur",
        description: "Inscrit un nouvel utilisateur avec le rôle `user`. Un compte admin par défaut est automatiquement créé si aucun n'existe.",
        operationId: "register",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterInput" },
            },
          },
        },
        responses: {
          "201": {
            description: "Compte créé avec succès",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    success: { type: "boolean", example: true },
                    user: {
                      type: "object",
                      properties: {
                        id:    { type: "string" },
                        email: { type: "string" },
                        name:  { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          "400": {
            description: "Données invalides ou email déjà utilisé",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "500": {
            description: "Erreur serveur",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
        },
      },
    },

    "/auth/signin": {
      post: {
        tags: ["Auth"],
        summary: "Se connecter (NextAuth)",
        description: "Authentification via NextAuth. Envoyer `email` et `password` en form-data. En cas de succès, un cookie de session `authjs.session-token` est défini.",
        operationId: "signin",
        requestBody: {
          required: true,
          content: {
            "application/x-www-form-urlencoded": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email:    { type: "string", format: "email", example: "admin@platform.com" },
                  password: { type: "string", example: "admin123" },
                  csrfToken: { type: "string", description: "Token CSRF obtenu via GET /api/auth/csrf" },
                },
              },
            },
          },
        },
        responses: {
          "200": { description: "Connexion réussie — cookie de session défini" },
          "401": { description: "Identifiants incorrects" },
        },
      },
    },

    "/auth/session": {
      get: {
        tags: ["Auth"],
        summary: "Obtenir la session courante",
        description: "Retourne les informations de la session active (utilisateur connecté).",
        operationId: "getSession",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Session active",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    user: {
                      type: "object",
                      properties: {
                        id:    { type: "string" },
                        name:  { type: "string" },
                        email: { type: "string" },
                        role:  { type: "string", enum: ["user", "admin"] },
                      },
                    },
                    expires: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
          "200 (vide)": { description: "Aucune session active — retourne `{}`" },
        },
      },
    },

    // ─── ARTICLES ────────────────────────────────────────────
    "/articles": {
      get: {
        tags: ["Articles"],
        summary: "Lister les articles",
        description: `Retourne les articles selon le contexte de l'appelant :
- **Non connecté** → articles approuvés uniquement
- **User connecté** → ses propres articles (tous statuts) + articles approuvés des autres
- **Admin connecté** → tous les articles (tous statuts)

Paramètre \`filter=mine\` (user connecté uniquement) → ses articles uniquement.`,
        operationId: "listArticles",
        security: [{ cookieAuth: [] }],
        parameters: [
          {
            name: "filter",
            in: "query",
            required: false,
            description: "Passer `mine` pour n'obtenir que ses propres articles (utilisateur connecté requis)",
            schema: { type: "string", enum: ["mine"] },
          },
        ],
        responses: {
          "200": {
            description: "Liste d'articles",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Article" },
                },
              },
            },
          },
        },
      },
      post: {
        tags: ["Articles"],
        summary: "Créer un article",
        description: "Soumet un nouvel article. Le statut est automatiquement défini à `pending` (en attente de validation admin). **Authentification requise.**",
        operationId: "createArticle",
        security: [{ cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ArticleInput" },
            },
          },
        },
        responses: {
          "201": {
            description: "Article créé",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Article" },
              },
            },
          },
          "400": {
            description: "Champs manquants",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "401": {
            description: "Non authentifié",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
        },
      },
    },

    "/articles/{id}": {
      get: {
        tags: ["Articles"],
        summary: "Obtenir un article par ID",
        description: `Retourne un article selon les règles de visibilité :
- **Article approuvé** → accessible par tous (connecté ou non)
- **Article pending/rejected** → accessible uniquement par l'auteur ou un admin`,
        operationId: "getArticle",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "ID de l'article" },
        ],
        responses: {
          "200": {
            description: "Article trouvé",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Article" },
              },
            },
          },
          "403": {
            description: "Accès refusé (article non approuvé et utilisateur non autorisé)",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "404": {
            description: "Article non trouvé",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
        },
      },
      patch: {
        tags: ["Articles"],
        summary: "Modifier ou valider un article",
        description: `Deux usages selon le rôle :
- **Auteur (propriétaire)** : modifier le contenu (\`title\`, \`excerpt\`, \`content\`). L'article repasse à \`pending\`.
- **Admin** : changer le statut (\`status: "approved"\` ou \`"rejected"\`).

**Authentification requise.**`,
        operationId: "patchArticle",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "ID de l'article" },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ArticlePatch" },
            },
          },
        },
        responses: {
          "200": {
            description: "Article mis à jour",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Article" },
              },
            },
          },
          "401": {
            description: "Non authentifié",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "403": {
            description: "Action non autorisée pour ce rôle",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "404": {
            description: "Article non trouvé",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
        },
      },
      delete: {
        tags: ["Articles"],
        summary: "Supprimer un article",
        description: "Supprime définitivement un article. L'auteur peut supprimer ses propres articles, l'admin peut supprimer n'importe quel article. **Authentification requise.**",
        operationId: "deleteArticle",
        security: [{ cookieAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" }, description: "ID de l'article" },
        ],
        responses: {
          "200": {
            description: "Article supprimé",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/Success" },
              },
            },
          },
          "401": {
            description: "Non authentifié",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "403": {
            description: "Accès refusé",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "404": {
            description: "Article non trouvé",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
        },
      },
    },

    // ─── USERS ───────────────────────────────────────────────
    "/users": {
      get: {
        tags: ["Users"],
        summary: "Lister tous les utilisateurs",
        description: "Retourne la liste de tous les utilisateurs (sans les mots de passe). **Réservé aux admins.**",
        operationId: "listUsers",
        security: [{ cookieAuth: [] }],
        responses: {
          "200": {
            description: "Liste des utilisateurs",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/User" },
                },
              },
            },
          },
          "401": {
            description: "Non authentifié",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
          "403": {
            description: "Accès refusé (rôle admin requis)",
            content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } },
          },
        },
      },
    },
  },
};

export async function GET() {
  return NextResponse.json(spec, {
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store",
    },
  });
}
