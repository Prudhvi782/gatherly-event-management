
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

const allowedTypes = [
  "ABOUT",
  "SCHEDULE",
  "SPEAKERS",
  "SPONSORS",
  "VENUE",
  "FAQS",
  "CONTACT",
  "CUSTOM",
];

export async function POST(request, { params }) {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    if (!allowedTypes.includes(body.type)) {
      return NextResponse.json(
        { success: false, message: "Invalid section type." },
        { status: 400 }
      );
    }

    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    const landingPage = await prisma.landingPage.findUnique({
      where: { eventId: id },
      select: { id: true },
    });

    if (!landingPage) {
      return NextResponse.json(
        { success: false, message: "Landing page not found." },
        { status: 404 }
      );
    }

    const lastSection = await prisma.pageSection.findFirst({
      where: { landingPageId: landingPage.id },
      orderBy: { position: "desc" },
      select: { position: true },
    });

    const section = await prisma.pageSection.create({
      data: {
        landingPageId: landingPage.id,
        type: body.type,
        title:
          typeof body.title === "string"
            ? body.title.trim().slice(0, 200)
            : null,
        content: body.content ?? undefined,
        position: (lastSection?.position ?? -1) + 1,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Section created successfully.",
        section,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create section error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create section." },
      { status: 500 }
    );
  }
}
