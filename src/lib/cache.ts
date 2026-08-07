import prisma from "@/lib/prisma";

// In-memory cache for default Organization and User lookup (prevents redundant DB roundtrips)
let cachedDefaultOrgId: string | null = null;
let cachedDefaultUserId: string | null = null;

export async function getCachedOrgId(sessionOrgId?: string | null): Promise<string | null> {
  if (sessionOrgId) return sessionOrgId;
  if (cachedDefaultOrgId) return cachedDefaultOrgId;

  const defaultOrg = await prisma.organization.findFirst({
    select: { id: true },
  });

  if (defaultOrg) {
    cachedDefaultOrgId = defaultOrg.id;
    return cachedDefaultOrgId;
  }

  return null;
}

export async function getCachedUserId(orgId: string, sessionUserId?: string | null): Promise<string | null> {
  if (sessionUserId) return sessionUserId;
  if (cachedDefaultUserId) return cachedDefaultUserId;

  const user = await prisma.user.findFirst({
    where: { orgId },
    select: { id: true },
  });

  if (user) {
    cachedDefaultUserId = user.id;
    return cachedDefaultUserId;
  }

  return null;
}
