import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

async function getOrgId(): Promise<string | null> {
  try {
    const session = await auth();
    if (session?.user?.orgId) return session.user.orgId;
  } catch {}
  const org = await prisma.organization.findFirst();
  return org?.id ?? null;
}

export async function GET(req: Request) {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });

    const session = await auth().catch(() => null);
    const userId = session?.user?.id;

    const notifications = await prisma.notification.findMany({
      where: {
        orgId,
        ...(userId ? { OR: [{ userId }, { userId: null }] } : {}),
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const unreadCount = notifications.filter((n) => !n.readAt).length;

    return NextResponse.json({ success: true, notifications, unreadCount });
  } catch (error) {
    console.error("[NotificationsAPI] GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch notifications" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });

    const { id, markAllRead } = await req.json();

    if (markAllRead) {
      await prisma.notification.updateMany({
        where: { orgId, readAt: null },
        data: { readAt: new Date() },
      });
      return NextResponse.json({ success: true, message: "All notifications marked as read" });
    }

    if (id) {
      await prisma.notification.update({
        where: { id },
        data: { readAt: new Date() },
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "No action specified" }, { status: 400 });
  } catch (error) {
    console.error("[NotificationsAPI] PATCH error:", error);
    return NextResponse.json({ success: false, error: "Failed to update notification" }, { status: 500 });
  }
}
