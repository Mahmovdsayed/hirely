import type { auth } from "../server/auth";

export type AuthUser = typeof auth.$Infer.Session.user;
