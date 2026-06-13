// Helpers de réponse partagés par les Route Handlers

export function unauthorized() {
  return Response.json({ error: "Non autorisé" }, { status: 401 });
}

export function notFound(message = "Introuvable") {
  return Response.json({ error: message }, { status: 404 });
}

export function serverError(e: unknown) {
  const message = e instanceof Error ? e.message : "Erreur serveur";
  return Response.json({ error: message }, { status: 500 });
}
