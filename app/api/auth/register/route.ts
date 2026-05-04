import { NextRequest, NextResponse } from "next/server";
import { createUser, findUserByEmail, seedAdmin } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    await seedAdmin();
    const { email, name, password } = await req.json();
    
    if (!email || !name || !password) {
      return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 });
    }
    
    if (password.length < 6) {
      return NextResponse.json({ error: "Le mot de passe doit faire au moins 6 caractères" }, { status: 400 });
    }
    
    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 400 });
    }
    
    const user = await createUser(email, name, password, "user");
    return NextResponse.json({ success: true, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Erreur serveur" }, { status: 500 });
  }
}
