import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hash } from "bcryptjs";
import eventBus from "@/lib/events/bus";

export async function POST(req: Request) {
  try {
    const { firstName, lastName, company, email, password } = await req.json();

    const rawEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const cleanFirst = typeof firstName === "string" ? firstName.trim() : "";
    const cleanLast = typeof lastName === "string" ? lastName.trim() : "";
    const cleanCompany = typeof company === "string" ? company.trim() : "";

    if (!cleanFirst || !cleanLast || !rawEmail || !password) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: rawEmail },
    });

    if (existingUser) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 400 });
    }

    const passwordHash = await hash(password, 12);

    const org = await prisma.organization.create({
      data: {
        name: cleanCompany || `${cleanFirst}'s Workspace`,
        industry: null,
        currency: "USD",
        timezone: "UTC",
        users: {
          create: {
            email: rawEmail,
            passwordHash,
            firstName: cleanFirst,
            lastName: cleanLast,
            role: "OWNER",
          },
        },
      },
      include: { users: true },
    });

    const newUser = org.users[0];

    // Emit event on EventBus
    eventBus.emit("user.registered", {
      orgId: org.id,
      userId: newUser.id,
      email: newUser.email,
      fullName: `${cleanFirst} ${cleanLast}`,
    });

    return NextResponse.json({ success: true, orgId: org.id, userId: newUser.id });
  } catch (error: any) {
    console.error("[RegisterAPI] Error:", error);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
