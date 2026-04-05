import RecipeCriteria from "@/components/RecipeCriteria";

export default function DashboardPage() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white/90 backdrop-blur-sm rounded-2xl px-5 py-4 mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-orange-500">Générer une recette</h1>
        <p className="text-gray-600 mt-2">
          Choisissez vos critères et laissez Kooki vous créer une recette personnalisée.
        </p>
      </div>
      <RecipeCriteria />
    </div>
  );
}
