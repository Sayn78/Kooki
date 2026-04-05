import Stripe from "stripe";

// Scaffold Stripe — pas de plans actifs pendant la bêta
// Décommenter STRIPE_PRICE_* dans .env.local quand les plans sont créés

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY ?? "", {
  apiVersion: "2026-02-25.clover",
});

// Plans Kooki (à définir dans le dashboard Stripe avant la mise en prod)
export const PLANS = {
  // BASIC: {
  //   name: "Basic",
  //   priceId: process.env.STRIPE_PRICE_BASIC!,
  //   price: 4.99,
  //   features: ["50 recettes/mois", "Frigo virtuel", "Liste de courses"],
  // },
  // PRO: {
  //   name: "Pro",
  //   priceId: process.env.STRIPE_PRICE_PRO!,
  //   price: 9.99,
  //   features: ["Recettes illimitées", "Frigo virtuel", "Liste de courses", "Valeurs nutritionnelles"],
  // },
} as const;
