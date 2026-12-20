"use server";

import { signIn } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { hash } from "bcryptjs";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";

// ============================================================
// Login Action
// ============================================================

export async function loginAction(
  _prevState: { error: string } | undefined,
  formData: FormData
) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw error;
  }

  redirect("/dashboard");
}

// ============================================================
// Register Action
// ============================================================

export async function registerAction(
  _prevState: { error: string } | undefined,
  formData: FormData
) {
  const firstName = formData.get("firstName") as string;
  const lastName = formData.get("lastName") as string;
  const company = formData.get("company") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const rawEmail = email ? email.trim().toLowerCase() : "";

  // Validation
  if (!firstName || !lastName || !rawEmail || !password) {
    return { error: "All fields are required." };
  }

  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email: rawEmail },
  });

  if (existingUser) {
    return { error: "An account with this email already exists." };
  }

  // Create organization + user
  const passwordHash = await hash(password, 12);

  await prisma.organization.create({
    data: {
      name: company?.trim() || `${firstName.trim()}'s Workspace`,
      industry: null,
      currency: "USD",
      timezone: "UTC",
      users: {
        create: {
          email: rawEmail,
          passwordHash,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          role: "OWNER",
        },
      },
    },
  });

  // Auto sign-in after registration
  try {
    await signIn("credentials", {
      email: rawEmail,
      password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Account created but auto-login failed. Please sign in manually." };
    }
    throw error;
  }

  redirect("/onboarding");
}
