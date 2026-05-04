import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAllUsers } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  
  const user = session.user as any;
  if (user.role !== "admin") return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  
  const users = await getAllUsers();
  const safe = users.map(({ password, ...u }) => u);
  return NextResponse.json(safe);
}
