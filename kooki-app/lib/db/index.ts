import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";

// Client Drizzle sur le driver HTTP serverless de Neon
// (compatible Vercel / Edge — une requête HTTP par query)
const sql = neon(process.env.DATABASE_URL!);

export const db = drizzle(sql, { schema });
