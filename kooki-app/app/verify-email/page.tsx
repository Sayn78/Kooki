import Link from "next/link";

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md text-center">
        <div className="text-6xl mb-6">📧</div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">Vérifiez votre boîte mail</h1>
        <p className="text-gray-500 mb-8">
          Un lien de confirmation vous a été envoyé. Cliquez dessus pour activer votre compte
          Kooki.
        </p>
        <Link href="/login" className="text-orange-500 hover:underline font-medium">
          Retour à la connexion
        </Link>
      </div>
    </div>
  );
}
