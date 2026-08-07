import prisma from "@/lib/prisma";
import type { ProjectStatus, TaskStatus } from "@prisma/client";

export async function getProjects(orgId: string) {
  return prisma.project.findMany({
    where: { orgId },
    orderBy: { createdAt: "desc" },
    include: {
      tasks: {
        select: { id: true, status: true },
      },
    },
  });
}

export async function createProject(
  orgId: string,
  data: {
    name: string;
    clientName?: string;
    status?: ProjectStatus;
    dueDate?: Date;
  }
) {
  return prisma.project.create({
    data: { ...data, orgId },
  });
}

export async function updateProject(
  orgId: string,
  projectId: string,
  data: Partial<{
    name: string;
    clientName: string;
    status: ProjectStatus;
    progress: number;
    dueDate: Date;
  }>
) {
  return prisma.project.updateMany({
    where: { id: projectId, orgId },
    data,
  });
}

export async function getProjectStats(orgId: string) {
  const [total, inProgress, completed, avgProgress] = await Promise.all([
    prisma.project.count({ where: { orgId } }),
    prisma.project.count({ where: { orgId, status: "IN_PROGRESS" } }),
    prisma.project.count({ where: { orgId, status: "COMPLETE" } }),
    prisma.project.aggregate({
      where: { orgId },
      _avg: { progress: true },
    }),
  ]);

  return {
    total,
    inProgress,
    completed,
    avgProgress: Math.round(avgProgress._avg.progress || 0),
  };
}
