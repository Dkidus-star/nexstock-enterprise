import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { z } from "zod";
import { authConfig } from "@/auth.config";
import { db } from "@/prisma/db";
import { verifyPassword } from "@/lib/password";
import type { TenantMembership } from "@/types/next-auth";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = credentialsSchema.safeParse(rawCredentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase().trim();
        const user = await db.orm.public.User.where({ email }).first();
        if (!user) return null;

        const isValid = await verifyPassword(
          parsed.data.password,
          user.passwordHash,
        );
        if (!isValid) return null;

        const rawMemberships = await db.orm.public.Membership.where({
          userId: user.id,
        })
          .include("organization")
          .all();

        const memberships: TenantMembership[] = rawMemberships.map((m) => ({
          organizationId: m.organizationId,
          orgSlug: m.organization.slug,
          orgName: m.organization.name,
          role: m.role,
        }));

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          memberships,
        };
      },
    }),
  ],
});
