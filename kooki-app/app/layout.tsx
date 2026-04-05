import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};
import { Chewy, Varela_Round } from 'next/font/google'
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";

const fredoka = Chewy({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-fredoka',
  display: 'swap',
})

const nunito = Varela_Round({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-nunito',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "Kooki — Cuisinez malin avec l'IA",
  description:
    "Générez des recettes personnalisées par IA, gérez votre frigo virtuel et créez vos listes de courses avec Kooki.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${fredoka.variable} ${nunito.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){var t=localStorage.getItem("theme");if(t==="dark")document.documentElement.classList.add("dark");})()` }} />
      </head>
      <body className="antialiased">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
