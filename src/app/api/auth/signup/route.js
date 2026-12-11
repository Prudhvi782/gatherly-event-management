
import { NextResponse } from "next/server";
import { randomBytes, createHash } from "node:crypto";
import argon2 from "argon2";
import prisma from "@/lib/prisma";

export async function POST(request) {
  try {
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid input." },
        { status: 400 }
      );
    }

    const { name, email, phone, password, description, logoUrl } = body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();
    const cleanDescription =
      typeof description === "string" ? description.trim() : "";

    const cleanLogoUrl =
      typeof logoUrl === "string" ? logoUrl.trim() : "";

    if (
      (description !== undefined && typeof description !== "string") ||
      (logoUrl !== undefined && typeof logoUrl !== "string") ||
      cleanDescription.length > 1000 ||
      cleanLogoUrl.length > 2048 ||
      (cleanLogoUrl && !/^https?:\/\/.+/i.test(cleanLogoUrl))
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid description and logo URL." },
        { status: 400 }
      );
    }

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanPhone ||
      !password ||
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanPhone.length > 20 ||
      password.length < 8 ||
      password.length > 128 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid details. Password must be 8–128 characters.",
        },
        { status: 400 }
      );
    }

    const existingOrganization = await prisma.organization.findUnique({
      where: { email: cleanEmail },
    });

    if (existingOrganization) {
      return NextResponse.json(
        { success: false, message: "Email is already registered." },
        { status: 409 }
      );
    }

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
    });

    const rawToken = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256")
      .update(rawToken)
      .digest("hex");

    const expiresAt = new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000
    );

    const organization = await prisma.organization.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        passwordHash,
        description: cleanDescription || null,
        logoUrl: cleanLogoUrl || null,
        sessions: {
          create: {
            tokenHash,
            expiresAt,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        createdAt: true,
      },
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Organization registered successfully.",
        organization,
      },
      { status: 201 }
    );

    response.cookies.set("session", rawToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    return response;
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "Email is already registered." },
        { status: 409 }
      );
    }

    console.error("Signup error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create your account." },
      { status: 500 }
    );
  }
}
