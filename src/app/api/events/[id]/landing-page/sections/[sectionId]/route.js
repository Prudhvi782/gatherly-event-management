
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

export async function PATCH(request, { params }) {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id, sectionId } = await params;
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const data = {};

    if (body.title !== undefined) {
      if (
        body.title !== null &&
        (typeof body.title !== "string" || body.title.length > 200)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid section title." },
          { status: 400 }
        );
      }

      data.title = body.title?.trim() || null;
    }

    if (body.content !== undefined) {
      if (
        body.content === undefined ||
        typeof body.content === "function"
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid section content." },
          { status: 400 }
        );
      }

      data.content = body.content;
    }

    if (body.isVisible !== undefined) {
      if (typeof body.isVisible !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Invalid visibility value." },
          { status: 400 }
        );
      }

      data.isVisible = body.isVisible;
    }

    if (body.position !== undefined) {
      if (!Number.isInteger(body.position) || body.position < 0) {
        return NextResponse.json(
          { success: false, message: "Invalid section position." },
          { status: 400 }
        );
      }
    }

    const updatedSection = await prisma.$transaction(async (tx) => {
      const section = await tx.pageSection.findFirst({
        where: {
          id: sectionId,
          landingPage: {
            eventId: id,
            event: {
              organizationId: organization.id,
            },
          },
        },
      });

      if (!section) {
        return null;
      }

      if (
        body.position !== undefined &&
        body.position !== section.position
      ) {
        const sectionCount = await tx.pageSection.count({
          where: {
            landingPageId: section.landingPageId,
          },
        });

        if (body.position >= sectionCount) {
          throw new Error("INVALID_POSITION");
        }

        if (body.position < section.position) {
          await tx.pageSection.updateMany({
            where: {
              landingPageId: section.landingPageId,
              position: {
                gte: body.position,
                lt: section.position,
              },
            },
            data: {
              position: {
                increment: 1,
              },
            },
          });
        } else {
          await tx.pageSection.updateMany({
            where: {
              landingPageId: section.landingPageId,
              position: {
                gt: section.position,
                lte: body.position,
              },
            },
            data: {
              position: {
                decrement: 1,
              },
            },
          });
        }

        data.position = body.position;
      }

      return tx.pageSection.update({
        where: { id: sectionId },
        data,
      });
    });

    if (!updatedSection) {
      return NextResponse.json(
        { success: false, message: "Section not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Section updated successfully.",
      section: updatedSection,
    });
  } catch (error) {
    if (error.message === "INVALID_POSITION") {
      return NextResponse.json(
        { success: false, message: "Position is outside the available section range." },
        { status: 400 }
      );
    }

    console.error("Update section error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update section." },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id, sectionId } = await params;

    const result = await prisma.pageSection.deleteMany({
      where: {
        id: sectionId,
        landingPage: {
          eventId: id,
          event: {
            organizationId: organization.id,
          },
        },
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, message: "Section not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Section deleted successfully.",
    });
  } catch (error) {
    console.error("Delete section error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete section." },
      { status: 500 }
    );
  }
}
