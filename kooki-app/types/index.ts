// ─────────────────────────────────────────────
// Kooki — Types TypeScript partagés
// ─────────────────────────────────────────────

// ── Profil utilisateur ────────────────────────

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  subscription_status: "beta" | "active" | "canceled";
  created_at: string;
  updated_at: string;
}

// ── Recettes ──────────────────────────────────

export type RecipeStatus = "pending" | "processing" | "done" | "error";

export interface RecipeCriteria {
  type_cuisine: string;
  regime: string;
  temps_preparation: string;
  nombre_personnes: string;
  difficulte: string;
  ingredient_principal?: string;
  source: "criteria" | "frigo" | "frigo_saved";
}

export interface RecipeIngredient {
  nom: string;
  quantite: string;
  unite: string;
}

export interface RecipeStep {
  numero: number;
  description: string;
}

export interface NutritionalValues {
  calories: number;
  proteines: number;
  glucides: number;
  lipides: number;
}

export interface RecipeContent {
  titre: string;
  description: string;
  temps_preparation: number;
  temps_cuisson: number;
  nombre_personnes: number;
  difficulte: string;
  ingredients: RecipeIngredient[];
  etapes: RecipeStep[];
  conseils: string[];
  valeurs_nutritionnelles?: NutritionalValues;
}

export interface FridgeSuggestion extends RecipeContent {
  ingredients_utilises: string[];
  ingredients_manquants: string[];
}

export interface FridgeSuggestContent {
  suggestions: FridgeSuggestion[];
}

export interface Recipe {
  id: string;
  user_id: string;
  title: string;
  status: RecipeStatus;
  criteria: RecipeCriteria;
  content: RecipeContent | FridgeSuggestContent | null;
  is_favorite: boolean;
  created_at: string;
  updated_at: string;
}

// ── Frigo virtuel ─────────────────────────────

export interface FridgeItem {
  id: string;
  user_id: string;
  nom: string;
  quantite: number | null;
  unite: string | null;
  categorie: string | null;
  created_at: string;
  updated_at: string;
}

export type FridgeCategory =
  | "Légumes & Fruits"
  | "Viandes & Poissons"
  | "Produits laitiers"
  | "Épicerie"
  | "Boulangerie"
  | "Surgelés"
  | "Boissons"
  | "Autre";

// ── Liste de courses ──────────────────────────

export interface ShoppingItem {
  id: string;
  user_id: string;
  nom: string;
  quantite: string | null;
  categorie: string | null;
  checked: boolean;
  ordre: number;
  created_at: string;
}

export type ShoppingCategory =
  | "Fruits & Légumes"
  | "Boucherie & Poissonnerie"
  | "Crémerie"
  | "Épicerie"
  | "Boulangerie & Viennoiserie"
  | "Surgelés"
  | "Boissons"
  | "Hygiène & Entretien"
  | "Autre";

// ── Critères de génération IA ─────────────────

export const CUISINE_TYPES = [
  "Française",
  "Italienne",
  "Asiatique",
  "Mexicaine",
  "Indienne",
  "Méditerranéenne",
  "Américaine",
  "Japonaise",
  "Marocaine",
  "Surprise du chef",
] as const;

export const DIET_TYPES = [
  "Aucun",
  "Végétarien",
  "Végétalien",
  "Sans gluten",
  "Sans lactose",
  "Halal",
  "Keto",
  "Faible en calories",
] as const;

export const PREP_TIMES = ["15min", "30min", "1h+"] as const;

export const SERVING_SIZES = ["1-2 personnes", "3-4 personnes", "5+ personnes"] as const;

export const DIFFICULTY_LEVELS = ["facile", "moyen", "chef"] as const;

export const INGREDIENT_TYPES = [
  "Aucun",
  "Pâtes",
  "Riz",
  "Poulet",
  "Pommes de terre",
  "Dinde",
  "Bœuf",
  "Poisson",
  "Légumes",
  "Œufs",
  "Autre",
] as const;

// ── API Response helpers ───────────────────────

export interface ApiError {
  error: string;
}
