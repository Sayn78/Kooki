// Seed du compte de démonstration Kooki sur Neon (Postgres + Neon Auth)
// Usage : npm run db:seed   (ou : node db/seed.mjs)
//
// 1. Crée (ou retrouve) l'utilisateur démo dans Neon Auth (neon_auth."user")
// 2. Upsert le profil dans public.profiles
// 3. Réinjecte les données démo (frigo, courses, recettes) — idempotent

import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
config({ path: join(__dirname, "..", ".env.local") });

const DATABASE_URL = process.env.DATABASE_URL;
const NEON_AUTH_BASE_URL = process.env.NEON_AUTH_BASE_URL;

if (!DATABASE_URL) throw new Error("DATABASE_URL manquant dans .env.local");
if (!NEON_AUTH_BASE_URL) throw new Error("NEON_AUTH_BASE_URL manquant dans .env.local");

const DEMO = { name: "Compte démo", email: "demo@kooki.fr", password: "Demo1234!" };

const sql = neon(DATABASE_URL);

async function findUserId() {
  const rows = await sql`select id from neon_auth."user" where email = ${DEMO.email} limit 1`;
  return rows[0]?.id ?? null;
}

async function ensureDemoUser() {
  let userId = await findUserId();
  if (userId) {
    console.log(`✓ Utilisateur démo déjà présent (${userId})`);
    return userId;
  }

  console.log("→ Création de l'utilisateur démo via Neon Auth…");
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const res = await fetch(`${NEON_AUTH_BASE_URL}/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify({ name: DEMO.name, email: DEMO.email, password: DEMO.password }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.warn(`  sign-up a répondu ${res.status}:`, JSON.stringify(json));
  }

  userId = json?.user?.id ?? (await findUserId());
  if (!userId) {
    throw new Error(
      "Impossible de créer/retrouver l'utilisateur démo. " +
        "Créez-le manuellement dans la Console Neon (Auth → Users), puis relancez le seed.",
    );
  }
  console.log(`✓ Utilisateur démo créé (${userId})`);
  return userId;
}

const fridge = [
  { nom: "Poulet", quantite: 500, unite: "g", categorie: "Viandes" },
  { nom: "Tomates", quantite: 3, unite: "unite(s)", categorie: "Legumes" },
  { nom: "Pates", quantite: 400, unite: "g", categorie: "Feculents" },
  { nom: "Fromage rape", quantite: 200, unite: "g", categorie: "Produits laitiers" },
  { nom: "Oignons", quantite: 2, unite: "unite(s)", categorie: "Legumes" },
  { nom: "Ail", quantite: 4, unite: "gousse(s)", categorie: "Legumes" },
];

const shopping = [
  { nom: "Lait", quantite: "1L", categorie: "Produits laitiers", checked: false, ordre: 1 },
  { nom: "Pain", quantite: "1 baguette", categorie: "Boulangerie", checked: true, ordre: 2 },
  { nom: "Oeufs", quantite: "6", categorie: "Produits laitiers", checked: false, ordre: 3 },
];

const recipes = [
  {
    title: "Poulet roti aux herbes",
    is_favorite: true,
    criteria: { type_cuisine: "Française", regime: "Aucun", temps_preparation: "30min", nombre_personnes: "3-4 personnes", difficulte: "facile", source: "criteria" },
    content: { titre: "Poulet roti aux herbes", description: "Un classique savoureux et parfume, ideal pour un repas en famille.", temps_preparation: 15, temps_cuisson: 45, nombre_personnes: 4, difficulte: "Facile", ingredients: [{ nom: "Poulet entier", quantite: "1.5", unite: "kg" }, { nom: "Herbes de Provence", quantite: "2", unite: "c. a soupe" }, { nom: "Ail", quantite: "4", unite: "gousses" }, { nom: "Huile d olive", quantite: "3", unite: "c. a soupe" }, { nom: "Sel et poivre", quantite: "", unite: "" }], etapes: [{ numero: 1, description: "Prechauffer le four a 200C." }, { numero: 2, description: "Melanger l huile d olive, les herbes de Provence et l ail ecrase." }, { numero: 3, description: "Badigeonner genereuseument le poulet de ce melange, y compris sous la peau." }, { numero: 4, description: "Enfourner 45 min en arrosant regulierement avec le jus de cuisson." }, { numero: 5, description: "Laisser reposer 10 min sous du papier aluminium avant de decouper." }], conseils: ["Verifier la cuisson avec un thermometre de cuisine (75C a coeur).", "Accompagner de pommes de terre roties dans le meme plat.", "Le repos est essentiel pour garder la viande juteuse."], valeurs_nutritionnelles: { calories: 320, proteines: 35, glucides: 2, lipides: 18 } },
  },
  {
    title: "Pasta tomates cerises et basilic",
    is_favorite: false,
    criteria: { type_cuisine: "Italienne", regime: "Végétarien", temps_preparation: "15min", nombre_personnes: "2 personnes", difficulte: "facile", source: "criteria" },
    content: { titre: "Pasta tomates cerises et basilic", description: "Une pasta fraiche et legere, prete en 15 minutes. Simple mais delicieuse.", temps_preparation: 5, temps_cuisson: 12, nombre_personnes: 2, difficulte: "Facile", ingredients: [{ nom: "Pates (spaghetti ou penne)", quantite: "200", unite: "g" }, { nom: "Tomates cerises", quantite: "250", unite: "g" }, { nom: "Basilic frais", quantite: "1", unite: "bouquet" }, { nom: "Ail", quantite: "2", unite: "gousses" }, { nom: "Huile d olive", quantite: "4", unite: "c. a soupe" }, { nom: "Parmesan rape", quantite: "30", unite: "g" }], etapes: [{ numero: 1, description: "Porter une grande casserole d eau salee a ebullition et cuire les pates al dente." }, { numero: 2, description: "Faire chauffer l huile dans une poele et faire revenir l ail emince 1 minute." }, { numero: 3, description: "Ajouter les tomates cerises coupees en deux, cuire 5 min jusqu a ce qu elles eclatent." }, { numero: 4, description: "Egoutter les pates en reservant une louche d eau de cuisson." }, { numero: 5, description: "Melanger les pates avec la sauce, ajouter un peu d eau de cuisson si besoin." }, { numero: 6, description: "Servir avec le basilic frais cisele et le parmesan." }], conseils: ["L eau de cuisson est precieuse pour lier la sauce, ne pas l oublier !", "Utiliser des tomates cerises bien mures pour plus de saveur.", "Ajouter un filet d huile d olive a cru avant de servir."], valeurs_nutritionnelles: { calories: 420, proteines: 14, glucides: 62, lipides: 14 } },
  },
  {
    title: "Omelette champignons et gruyere",
    is_favorite: true,
    criteria: { type_cuisine: "Française", regime: "Végétarien", temps_preparation: "15min", nombre_personnes: "2 personnes", difficulte: "facile", source: "criteria" },
    content: { titre: "Omelette champignons et gruyere", description: "Une omelette genereuse et fondante, parfaite pour un repas rapide et nourrissant.", temps_preparation: 10, temps_cuisson: 8, nombre_personnes: 2, difficulte: "Facile", ingredients: [{ nom: "Oeufs", quantite: "4", unite: "" }, { nom: "Champignons de Paris", quantite: "150", unite: "g" }, { nom: "Gruyere rape", quantite: "60", unite: "g" }, { nom: "Beurre", quantite: "20", unite: "g" }, { nom: "Ciboulette fraiche", quantite: "", unite: "quelques brins" }, { nom: "Sel et poivre", quantite: "", unite: "" }], etapes: [{ numero: 1, description: "Emincer les champignons et les faire revenir au beurre 5 min jusqu a evaporation de l eau." }, { numero: 2, description: "Battre les oeufs avec le sel, le poivre et la ciboulette ciselee." }, { numero: 3, description: "Faire fondre une noix de beurre dans une poele antiadhesive a feu moyen-vif." }, { numero: 4, description: "Verser les oeufs battus et laisser les bords prendre 30 secondes." }, { numero: 5, description: "Repartir les champignons et le gruyere rape sur une moitie de l omelette." }, { numero: 6, description: "Plier l omelette en deux et servir immediatement." }], conseils: ["Ne pas trop cuire pour garder le coeur legerement baveuse.", "La poele doit etre bien chaude avant de verser les oeufs.", "Varier avec d autres fromages : comte, mozzarella ou feta."], valeurs_nutritionnelles: { calories: 380, proteines: 24, glucides: 3, lipides: 30 } },
  },
];

async function main() {
  const userId = await ensureDemoUser();

  await sql`insert into profiles (id, email, display_name, subscription_status)
            values (${userId}, ${DEMO.email}, ${DEMO.name}, 'beta')
            on conflict (id) do nothing`;
  console.log("✓ Profil démo prêt");

  // Idempotent : on repart d'un état propre pour le compte démo
  await sql`delete from recipes where user_id = ${userId}`;
  await sql`delete from fridge_items where user_id = ${userId}`;
  await sql`delete from shopping_list_items where user_id = ${userId}`;

  for (const f of fridge) {
    await sql`insert into fridge_items (user_id, nom, quantite, unite, categorie)
              values (${userId}, ${f.nom}, ${f.quantite}, ${f.unite}, ${f.categorie})`;
  }
  console.log(`✓ ${fridge.length} ingrédients ajoutés au frigo`);

  for (const s of shopping) {
    await sql`insert into shopping_list_items (user_id, nom, quantite, categorie, checked, ordre)
              values (${userId}, ${s.nom}, ${s.quantite}, ${s.categorie}, ${s.checked}, ${s.ordre})`;
  }
  console.log(`✓ ${shopping.length} articles ajoutés aux courses`);

  for (const r of recipes) {
    await sql`insert into recipes (user_id, title, status, is_favorite, criteria, content)
              values (${userId}, ${r.title}, 'done', ${r.is_favorite},
                      ${JSON.stringify(r.criteria)}::jsonb, ${JSON.stringify(r.content)}::jsonb)`;
  }
  console.log(`✓ ${recipes.length} recettes ajoutées`);

  console.log("\n✅ Seed terminé. Connexion démo : demo@kooki.fr / Demo1234!");
}

main().catch((e) => {
  console.error("\n❌ Seed échoué :", e.message);
  process.exit(1);
});
