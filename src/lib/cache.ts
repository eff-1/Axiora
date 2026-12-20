// Strict tenant-scoped helpers (never fall back to another organization's ID)

export async function getCachedOrgId(sessionOrgId?: string | null): Promise<string | null> {
  return sessionOrgId || null;
}

export async function getCachedUserId(_orgId: string, sessionUserId?: string | null): Promise<string | null> {
  return sessionUserId || null;
}
