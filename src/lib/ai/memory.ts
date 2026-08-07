import prisma from "@/lib/prisma";

export type MemoryScope = "SESSION" | "TENANT" | "OPERATIONAL";

export interface AIMemoryItem {
  id: string;
  scope: MemoryScope;
  key: string;
  value: string;
  category: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Saves or updates an AI Memory record for an organization.
 */
export async function saveAIMemory(
  orgId: string,
  scope: MemoryScope,
  key: string,
  value: string,
  category?: string
): Promise<AIMemoryItem> {
  const existing = await prisma.aIMemory.findFirst({
    where: { orgId, scope, key },
  });

  if (existing) {
    return prisma.aIMemory.update({
      where: { id: existing.id },
      data: {
        value,
        category: category || existing.category,
      },
    });
  }

  return prisma.aIMemory.create({
    data: {
      orgId,
      scope,
      key,
      value,
      category: category || null,
    },
  });
}

/**
 * Retrieves AI Memory records for an organization with optional scope/category filtering.
 */
export async function getAIMemories(
  orgId: string,
  scope?: MemoryScope,
  category?: string,
  limit = 20
): Promise<AIMemoryItem[]> {
  return prisma.aIMemory.findMany({
    where: {
      orgId,
      ...(scope ? { scope } : {}),
      ...(category ? { category } : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: limit,
  });
}

/**
 * Contextual memory retrieval for AI agent reasoning.
 * Matches keywords from user message against stored keys, values, and categories.
 */
export async function retrieveContextualMemories(
  orgId: string,
  userMessage: string
): Promise<AIMemoryItem[]> {
  if (!orgId) return [];

  const allMemories = await prisma.aIMemory.findMany({
    where: { orgId },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });

  if (allMemories.length === 0) return [];

  const msgLower = userMessage.toLowerCase();
  const matched = allMemories.filter((mem) => {
    const keyMatch = mem.key.toLowerCase().split(/[\s_.-]+/).some((w) => w.length > 2 && msgLower.includes(w));
    const valMatch = mem.value.toLowerCase().includes(msgLower);
    const catMatch = mem.category ? mem.category.toLowerCase().includes(msgLower) : false;
    return keyMatch || valMatch || catMatch;
  });

  // If specific keyword matches found, return them. Otherwise return top 5 general tenant memories as default context.
  if (matched.length > 0) {
    return matched.slice(0, 5);
  }

  return allMemories.filter((m) => m.scope === "TENANT").slice(0, 3);
}

/**
 * Deletes an AI Memory record by ID.
 */
export async function deleteAIMemory(orgId: string, id: string): Promise<boolean> {
  const result = await prisma.aIMemory.deleteMany({
    where: { id, orgId },
  });
  return result.count > 0;
}
