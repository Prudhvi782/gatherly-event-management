
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import prisma from "@/lib/prisma";

export async function POST(request) {
  try {
    const rawToken = request.cookies.get("session")?.value;

    if (rawToken) {
      const tokenHash = createHash("sha256")
        .update(rawToken)
        .digest("hex");

      await prisma.session.deleteMany({
        where: { tokenHash },
      });
    }

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    });

    response.cookies.set("session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Logout error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to log out." },
      { status: 500 }
    );
  }
}
