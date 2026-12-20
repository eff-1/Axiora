import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export type WorkspaceRole = "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";

export interface TenantSession {
  userId: string;
  orgId: string;
  orgName: string;
  role: WorkspaceRole;
  email: string;
  firstName: string;
  lastName: string;
}

const ROLE_RANK: Record<WorkspaceRole, number> = {
  VIEWER: 1,
  MEMBER: 2,
  ADMIN: 3,
  OWNER: 4,
};

export async function getTenantSession(): Promise<TenantSession | null> {
  const session = await auth();
  const u = session?.user as any;
  if (!u?.id || !u?.orgId) {
    return null;
  }
  const role: WorkspaceRole =
    u.role && u.role in ROLE_RANK ? (u.role as WorkspaceRole) : "MEMBER";
  return {
    userId: u.id,
    orgId: u.orgId,
    orgName: u.orgName || "Workspace",
    role,
    email: u.email || "",
    firstName: u.firstName || "",
    lastName: u.lastName || "",
  };
}

export function hasMinRole(role: WorkspaceRole, minRole: WorkspaceRole): boolean {
  return ROLE_RANK[role] >= ROLE_RANK[minRole];
}

export function canAccessFinance(role: WorkspaceRole): boolean {
  return hasMinRole(role, "ADMIN") || role === "OWNER";
}

export function canWriteWorkspace(role: WorkspaceRole): boolean {
  return hasMinRole(role, "MEMBER");
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Authentication required." },
    { status: 401 }
  );
}

export function forbiddenResponse(message = "Insufficient workspace permissions.") {
  return NextResponse.json({ success: false, error: message }, { status: 403 });
}
