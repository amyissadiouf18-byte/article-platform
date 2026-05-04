import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getArticleById, updateArticleStatus, deleteArticle, updateArticle } from "@/lib/db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  const article = await getArticleById(id);
  
  if (!article) return NextResponse.json({ error: "Article non trouvé" }, { status: 404 });
  
  const user = session?.user as any;
  
  // Approved: visible to all
  if (article.status === "approved") return NextResponse.json(article);
  
  // Not approved: only owner or admin
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  if (user.role === "admin" || user.id === article.authorId) return NextResponse.json(article);
  
  return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  
  const user = session.user as any;
  const body = await req.json();
  const article = await getArticleById(id);
  
  if (!article) return NextResponse.json({ error: "Article non trouvé" }, { status: 404 });
  
  // Admin can change status
  if (body.status && user.role === "admin") {
    const updated = await updateArticleStatus(id, body.status);
    return NextResponse.json(updated);
  }
  
  // Owner can edit content (resets to pending)
  if ((body.title || body.content || body.excerpt) && user.id === article.authorId) {
    const updated = await updateArticle(id, body);
    return NextResponse.json(updated);
  }
  
  return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  
  const user = session.user as any;
  const article = await getArticleById(id);
  
  if (!article) return NextResponse.json({ error: "Article non trouvé" }, { status: 404 });
  if (user.role !== "admin" && user.id !== article.authorId) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }
  
  await deleteArticle(id);
  return NextResponse.json({ success: true });
}
