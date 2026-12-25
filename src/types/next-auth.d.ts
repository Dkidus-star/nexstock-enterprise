import type { DefaultSession } from "next-auth";
import "next-auth/jwt";

export type TenantRole = "ADMIN" | "MANAGER" | "STAFF";

export interface TenantMembership {
  organizationId: string;
  orgSlug: string;
  orgName: string;
  role: TenantRole;
}

declare module "next-auth" {
  interface User {
    memberships?: TenantMembership[];
  }

  interface Session {
    user: {
      id: string;
      memberships: TenantMembership[];
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    memberships?: TenantMembership[];
  }
}
