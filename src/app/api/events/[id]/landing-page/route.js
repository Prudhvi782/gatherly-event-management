
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

export async function GET(request, { params }) {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: {
        landingPage: {
          include: {
            sections: {
              orderBy: { position: "asc" },
            },
          },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      landingPage: event.landingPage,
    });
  } catch (error) {
    console.error("Get landing page error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch landing page." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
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

    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: {
        id: true,
        bannerUrl: true,
        landingPage: { select: { id: true } },
      },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    if (!event.landingPage) {
      return NextResponse.json(
        { success: false, message: "Landing page not found." },
        { status: 404 }
      );
    }

    if (body.bannerUrl !== undefined) {
      if (typeof body.bannerUrl !== "string" || body.bannerUrl.length > 2000) {
        return NextResponse.json(
          { success: false, message: "Invalid banner image URL." },
          { status: 400 }
        );
      }

      if (body.bannerUrl.trim()) {
        try {
          const url = new URL(body.bannerUrl.trim());

          if (!["http:", "https:"].includes(url.protocol)) {
            throw new Error("Invalid protocol");
          }
        } catch {
          return NextResponse.json(
            { success: false, message: "Please provide a valid HTTP or HTTPS banner URL." },
            { status: 400 }
          );
        }
      }
    }

    const allowedFields = [
      "template",
      "heading",
      "description",
      "highlights",
      "theme",
    ];

    const data = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        data[field] = body[field];
      }
    }

    if (
      data.template !== undefined &&
      (typeof data.template !== "string" || !data.template.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid template." },
        { status: 400 }
      );
    }

    if (
      data.heading !== undefined &&
      data.heading !== null &&
      (typeof data.heading !== "string" || data.heading.length > 200)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid heading." },
        { status: 400 }
      );
    }

    if (
      data.description !== undefined &&
      data.description !== null &&
      typeof data.description !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid description." },
        { status: 400 }
      );
    }

    const landingPage = await prisma.$transaction(async (tx) => {
      if (body.bannerUrl !== undefined) {
        await tx.event.update({
          where: { id: event.id },
          data: {
            bannerUrl: body.bannerUrl.trim() || null,
          },
        });
      }

      return tx.landingPage.update({
        where: { eventId: id },
        data,
        include: {
          sections: {
            orderBy: { position: "asc" },
          },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Landing page updated successfully.",
      landingPage,
    });
  } catch (error) {
    console.error("Update landing page error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update landing page." },
      { status: 500 }
    );
  }
}
