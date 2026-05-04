import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export type Role = "admin" | "user";
export type ArticleStatus = "pending" | "approved" | "rejected";

export interface User {
  id: string;
  email: string;
  name: string;
  password: string;
  role: Role;
  createdAt: string;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  status: ArticleStatus;
  createdAt: string;
  updatedAt: string;
  authorId: string;
  authorName: string;
}

interface DB {
  users: User[];
  articles: Article[];
}

function readDB(): DB {
  if (!fs.existsSync(path.dirname(DB_PATH))) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initialDB: DB = { users: [], articles: [] };
    fs.writeFileSync(DB_PATH, JSON.stringify(initialDB, null, 2));
    return initialDB;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function writeDB(db: DB) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function generateId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

// Users
export async function createUser(email: string, name: string, password: string, role: Role = "user"): Promise<User> {
  const db = readDB();
  const existing = db.users.find((u) => u.email === email);
  if (existing) throw new Error("Email already exists");
  const hashed = await bcrypt.hash(password, 10);
  const user: User = {
    id: generateId(),
    email,
    name,
    password: hashed,
    role,
    createdAt: new Date().toISOString(),
  };
  db.users.push(user);
  writeDB(db);
  return user;
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const db = readDB();
  return db.users.find((u) => u.email === email) || null;
}

export async function findUserById(id: string): Promise<User | null> {
  const db = readDB();
  return db.users.find((u) => u.id === id) || null;
}

export async function getAllUsers(): Promise<User[]> {
  const db = readDB();
  return db.users;
}

// Articles
export async function createArticle(
  title: string,
  content: string,
  excerpt: string,
  authorId: string,
  authorName: string
): Promise<Article> {
  const db = readDB();
  const article: Article = {
    id: generateId(),
    title,
    content,
    excerpt,
    status: "pending",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    authorId,
    authorName,
  };
  db.articles.push(article);
  writeDB(db);
  return article;
}

export async function getArticleById(id: string): Promise<Article | null> {
  const db = readDB();
  return db.articles.find((a) => a.id === id) || null;
}

export async function getApprovedArticles(): Promise<Article[]> {
  const db = readDB();
  return db.articles.filter((a) => a.status === "approved").sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getAllArticles(): Promise<Article[]> {
  const db = readDB();
  return db.articles.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getArticlesByUser(userId: string): Promise<Article[]> {
  const db = readDB();
  return db.articles.filter((a) => a.authorId === userId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function updateArticleStatus(id: string, status: ArticleStatus): Promise<Article | null> {
  const db = readDB();
  const idx = db.articles.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.articles[idx].status = status;
  db.articles[idx].updatedAt = new Date().toISOString();
  writeDB(db);
  return db.articles[idx];
}

export async function deleteArticle(id: string): Promise<boolean> {
  const db = readDB();
  const idx = db.articles.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  db.articles.splice(idx, 1);
  writeDB(db);
  return true;
}

export async function updateArticle(id: string, data: Partial<Pick<Article, "title" | "content" | "excerpt">>): Promise<Article | null> {
  const db = readDB();
  const idx = db.articles.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  db.articles[idx] = { ...db.articles[idx], ...data, updatedAt: new Date().toISOString(), status: "pending" };
  writeDB(db);
  return db.articles[idx];
}

// Seed admin
export async function seedAdmin() {
  const db = readDB();
  const adminExists = db.users.find((u) => u.role === "admin");
  if (!adminExists) {
    await createUser("admin@platform.com", "Administrateur", "admin123", "admin");
  }
}
