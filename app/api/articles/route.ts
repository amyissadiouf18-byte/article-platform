import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  createArticle,
  getApprovedArticles,
  getAllArticles,
  getArticlesByUser,
} from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter");

  if (!session) {
    const articles = await getApprovedArticles();
    return NextResponse.json(articles);
  }

  const user = session.user as any;
  
  if (user.role === "admin") {
    const articles = await getAllArticles();
    return NextResponse.json(articles);
  }

  if (filter === "mine") {
    const articles = await getArticlesByUser(user.id);
    return NextResponse.json(articles);
  }

  // For logged-in users: approved articles + their own
  const approved = await getApprovedArticles();
  const mine = await getArticlesByUser(user.id);
  
  // Merge: own articles + approved others
  const ownIds = new Set(mine.map((a) => a.id));
  const others = approved.filter((a) => !ownIds.has(a.id));
  const merged = [...mine, ...others].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  
  return NextResponse.json(merged);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  try {
    const { title, content, excerpt } = await req.json();
    
    if (!title || !content || !excerpt) {
      return NextResponse.json({ error: "Titre, contenu et extrait sont requis" }, { status: 400 });
    }

    const user = session.user as any;
    const article = await createArticle(title, content, excerpt, user.id, user.name || user.email);
    return NextResponse.json(article, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
