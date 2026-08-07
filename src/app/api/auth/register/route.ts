import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { hash } from "bcryptjs";
import eventBus from "@/lib/events/bus";

export async function POST(req: Request) {
  try {
    const { firstName, lastName, company, email, password } = await req.json();

    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ error: "All fields are required." }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 400 });
    }

    const passwordHash = await hash(password, 12);

    const org = await prisma.organization.create({
      data: {
        name: company || `${firstName}'s Workspace`,
        industry: "Technology",
        users: {
          create: {
            email,
            passwordHash,
            firstName,
            lastName,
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
      fullName: `${firstName} ${lastName}`,
    });

    return NextResponse.json({ success: true, orgId: org.id, userId: newUser.id });
  } catch (error: any) {
    console.error("[RegisterAPI] Error:", error);
    return NextResponse.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
