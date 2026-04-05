import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { email } = await req.json();

  if (!email) {
    return Response.json({ error: "Email requis." }, { status: 400 });
  }

  const supabase = await createClient();

  // On ne révèle pas si l'email existe — réponse identique dans tous les cas
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
  });

  return Response.json({ ok: true });
}
