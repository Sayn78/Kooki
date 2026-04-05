import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const { email, password } = await req.json();

  if (!email || !password) {
    return Response.json({ error: "Email et mot de passe requis." }, { status: 400 });
  }

  if (password.length < 8) {
    return Response.json(
      { error: "Le mot de passe doit contenir au moins 8 caractères." },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: false,
  });

  if (error) {
    if (error.message.includes("already registered")) {
      return Response.json({ error: "Cet email est déjà utilisé." }, { status: 409 });
    }
    return Response.json({ error: error.message }, { status: 400 });
  }

  return Response.json({ userId: data.user?.id }, { status: 201 });
}
