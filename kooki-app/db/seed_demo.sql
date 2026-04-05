-- =============================================================================
-- SEED COMPTE DÉMONSTRATION
-- =============================================================================
-- Instructions :
-- 1. Dans Supabase Dashboard → Authentication → Users → "Add User"
--    Email : demo@kooki.fr | Password : Demo1234! | Cocher "Auto Confirm User"
-- 2. Récupérer l'UUID du user créé (colonne "UID")
-- 3. Remplacer TOUTES les occurrences de '76ab6b8a-da66-4150-b815-71a97461a5b2' ci-dessous par cet UUID
-- 4. Exécuter ce script dans Supabase Dashboard → SQL Editor
-- =============================================================================

-- Profil : requis par la FK avant d'insérer dans les autres tables
INSERT INTO profiles (id, email, display_name, subscription_status)
VALUES (
  '76ab6b8a-da66-4150-b815-71a97461a5b2',
  'demo@kooki.fr',
  'Compte démo',
  'free'
) ON CONFLICT (id) DO NOTHING;

-- Frigo : 6 ingrédients pré-seedés
INSERT INTO fridge_items (user_id, nom, quantite, unite, categorie) VALUES
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Poulet', 500, 'g', 'Viandes'),
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Tomates', 3, 'unité(s)', 'Légumes'),
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Pâtes', 400, 'g', 'Féculents'),
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Fromage râpé', 200, 'g', 'Produits laitiers'),
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Oignons', 2, 'unité(s)', 'Légumes'),
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Ail', 4, 'gousse(s)', 'Légumes');

-- Courses : 3 items avec états variés
INSERT INTO shopping_list_items (user_id, nom, quantite, categorie, checked, ordre) VALUES
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Lait', '1L', 'Produits laitiers', false, 1),
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Pain', '1 baguette', 'Boulangerie', true, 2),
  ('76ab6b8a-da66-4150-b815-71a97461a5b2', 'Œufs', '6', 'Produits laitiers', false, 3);

-- Recettes : 3 exemples complets avec status=done
INSERT INTO recipes (user_id, title, status, is_favorite, criteria, content) VALUES
(
  '76ab6b8a-da66-4150-b815-71a97461a5b2',
  'Poulet rôti aux herbes',
  'done',
  true,
  '{"type_cuisine":"Française","regime":"Aucun","temps_preparation":"30min","nombre_personnes":"3-4 personnes","difficulte":"facile","source":"criteria"}',
  '{"titre":"Poulet rôti aux herbes","description":"Un classique savoureux et parfumé, idéal pour un repas en famille.","temps_preparation":"15 min","temps_cuisson":"45 min","nombre_personnes":4,"difficulte":"Facile","ingredients":[{"nom":"Poulet entier","quantite":"1.5","unite":"kg"},{"nom":"Herbes de Provence","quantite":"2","unite":"c. à soupe"},{"nom":"Ail","quantite":"4","unite":"gousses"},{"nom":"Huile d''olive","quantite":"3","unite":"c. à soupe"},{"nom":"Sel et poivre","quantite":"","unite":""}],"etapes":["Préchauffer le four à 200°C.","Mélanger l''huile d''olive, les herbes de Provence et l''ail écrasé.","Badigeonner généreusement le poulet de ce mélange, y compris sous la peau.","Enfourner 45 min en arrosant régulièrement avec le jus de cuisson.","Laisser reposer 10 min sous du papier aluminium avant de découper."],"conseils":["Vérifier la cuisson avec un thermomètre de cuisine (75°C à cœur).","Accompagner de pommes de terre rôties dans le même plat.","Le repos est essentiel pour garder la viande juteuse."],"valeurs_nutritionnelles":{"calories":"320 kcal","proteines":"35g","glucides":"2g","lipides":"18g"}}'
),
(
  '76ab6b8a-da66-4150-b815-71a97461a5b2',
  'Pasta tomates cerises et basilic',
  'done',
  false,
  '{"type_cuisine":"Italienne","regime":"Végétarien","temps_preparation":"15min","nombre_personnes":"2 personnes","difficulte":"facile","source":"criteria"}',
  '{"titre":"Pasta tomates cerises et basilic","description":"Une pasta fraîche et légère, prête en 15 minutes. Simple mais délicieuse.","temps_preparation":"5 min","temps_cuisson":"12 min","nombre_personnes":2,"difficulte":"Facile","ingredients":[{"nom":"Pâtes (spaghetti ou penne)","quantite":"200","unite":"g"},{"nom":"Tomates cerises","quantite":"250","unite":"g"},{"nom":"Basilic frais","quantite":"1","unite":"bouquet"},{"nom":"Ail","quantite":"2","unite":"gousses"},{"nom":"Huile d''olive","quantite":"4","unite":"c. à soupe"},{"nom":"Parmesan râpé","quantite":"30","unite":"g"}],"etapes":["Porter une grande casserole d''eau salée à ébullition et cuire les pâtes al dente.","Faire chauffer l''huile dans une poêle et faire revenir l''ail émincé 1 minute.","Ajouter les tomates cerises coupées en deux, cuire 5 min jusqu''à ce qu''elles éclatent.","Égoutter les pâtes en réservant une louche d''eau de cuisson.","Mélanger les pâtes avec la sauce, ajouter un peu d''eau de cuisson si besoin.","Servir avec le basilic frais ciselé et le parmesan."],"conseils":["L''eau de cuisson est précieuse pour lier la sauce — ne pas l''oublier !","Utiliser des tomates cerises bien mûres pour plus de saveur.","Ajouter un filet d''huile d''olive à cru avant de servir."],"valeurs_nutritionnelles":{"calories":"420 kcal","proteines":"14g","glucides":"62g","lipides":"14g"}}'
),
(
  '76ab6b8a-da66-4150-b815-71a97461a5b2',
  'Omelette champignons et gruyère',
  'done',
  true,
  '{"type_cuisine":"Française","regime":"Végétarien","temps_preparation":"15min","nombre_personnes":"2 personnes","difficulte":"facile","source":"criteria"}',
  '{"titre":"Omelette champignons et gruyère","description":"Une omelette généreuse et fondante, parfaite pour un repas rapide et nourrissant.","temps_preparation":"10 min","temps_cuisson":"8 min","nombre_personnes":2,"difficulte":"Facile","ingredients":[{"nom":"Œufs","quantite":"4","unite":""},{"nom":"Champignons de Paris","quantite":"150","unite":"g"},{"nom":"Gruyère râpé","quantite":"60","unite":"g"},{"nom":"Beurre","quantite":"20","unite":"g"},{"nom":"Ciboulette fraîche","quantite":"","unite":"quelques brins"},{"nom":"Sel et poivre","quantite":"","unite":""}],"etapes":["Émincer les champignons et les faire revenir au beurre 5 min jusqu''à évaporation de l''eau.","Battre les œufs avec le sel, le poivre et la ciboulette ciselée.","Faire fondre une noix de beurre dans une poêle antiadhésive à feu moyen-vif.","Verser les œufs battus et laisser les bords prendre 30 secondes.","Répartir les champignons et le gruyère râpé sur une moitié de l''omelette.","Plier l''omelette en deux et servir immédiatement."],"conseils":["Ne pas trop cuire pour garder le cœur légèrement baveuse — c''est le secret !","La poêle doit être bien chaude avant de verser les œufs.","Varier avec d''autres fromages : comté, mozzarella ou feta."],"valeurs_nutritionnelles":{"calories":"380 kcal","proteines":"24g","glucides":"3g","lipides":"30g"}}'
);
