// Scaffold Stripe Webhook — inactif pendant la bêta
// Décommenter et implémenter quand les plans Stripe sont créés

export async function POST(req: Request) {
  // TODO : vérifier la signature Stripe et traiter les events
  // const sig = req.headers.get("stripe-signature");
  // const body = await req.text();
  // const event = stripe.webhooks.constructEvent(body, sig!, process.env.STRIPE_WEBHOOK_SECRET!);
  //
  // switch (event.type) {
  //   case "checkout.session.completed":
  //     // Mettre à jour subscription_status → "active" dans profiles
  //     break;
  //   case "customer.subscription.deleted":
  //     // Mettre à jour subscription_status → "canceled"
  //     break;
  // }

  return Response.json({ received: true });
}
