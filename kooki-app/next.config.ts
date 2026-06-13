import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le dépôt git est un cran au-dessus (E:\Claude-Code\Kooki) : sans ça, Turbopack/Tailwind
  // infèrent la racine du workspace au niveau du .git et ne résolvent plus les node_modules
  // (ex : "Can't resolve 'tailwindcss'"). On épingle la racine sur kooki-app.
  turbopack: {
    root: __dirname,
  },
  outputFileTracingRoot: __dirname,
};

export default nextConfig;
