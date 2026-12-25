import "server-only";
import { db } from "@/prisma/db";

export { db };
export type Database = typeof db;
