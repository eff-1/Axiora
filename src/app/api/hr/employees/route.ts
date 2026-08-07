import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import eventBus from "@/lib/events/bus";

async function getOrgId(): Promise<string | null> {
  try {
    const session = await auth();
    if (session?.user?.orgId) return session.user.orgId;
  } catch {}
  const org = await prisma.organization.findFirst();
  return org?.id ?? null;
}

export async function GET() {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: true, employees: [] });

    const employees = await prisma.employee.findMany({
      where: { orgId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, employees });
  } catch (error) {
    console.error("HR Employees GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch employees" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const orgId = await getOrgId();
    if (!orgId) return NextResponse.json({ success: false, error: "Organization not found" }, { status: 400 });

    const body = await req.json();
    const { firstName, lastName, email, phone, department, jobTitle, salary } = body;

    if (!firstName || !lastName || !email) {
      return NextResponse.json({ success: false, error: "First name, last name, and email are required" }, { status: 400 });
    }

    // Check for duplicate email within org
    const existing = await prisma.employee.findUnique({ where: { orgId_email: { orgId, email } } });
    if (existing) {
      return NextResponse.json({ success: false, error: "An employee with this email already exists" }, { status: 409 });
    }

    const employee = await prisma.employee.create({
      data: {
        orgId,
        firstName,
        lastName,
        email,
        phone,
        department: department ?? "General",
        jobTitle: jobTitle ?? "Employee",
        salary: salary ? Number(salary) : null,
        status: "ACTIVE",
      },
    });

    // Emit event for EventBus / Automation
    eventBus.emit("user.registered", {
      orgId,
      userId: employee.id,
      email: employee.email,
      fullName: `${employee.firstName} ${employee.lastName}`,
    });

    // Audit log
    await prisma.auditLog.create({
      data: {
        orgId,
        action: "EMPLOYEE_ONBOARDED",
        resource: "Employee",
        details: JSON.stringify({ id: employee.id, name: `${employee.firstName} ${employee.lastName}`, department: employee.department }),
      },
    });

    return NextResponse.json({ success: true, employee });
  } catch (error) {
    console.error("HR Employee creation error:", error);
    return NextResponse.json({ success: false, error: "Failed to onboard employee" }, { status: 500 });
  }
}
