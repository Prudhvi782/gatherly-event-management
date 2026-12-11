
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

    const { id } = await params;
    const body = await request.json();

    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      include: {
        landingPage: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    if (body.action === "PUBLISH") {
      if (!event.landingPage) {
        return NextResponse.json(
          { success: false, message: "Landing page is not configured." },
          { status: 400 }
        );
      }

      const ticketCount = await prisma.ticketCategory.count({
        where: {
          eventId: id,
          isActive: true,
        },
      });

      if (ticketCount === 0) {
        return NextResponse.json(
          { success: false, message: "Create at least one active ticket category before publishing." },
          { status: 400 }
        );
      }

      const updatedEvent = await prisma.event.update({
        where: { id },
        data: {
          status: "PUBLISHED",
          registrationCloseAt: null,
          landingPage: {
            update: {
              isPublished: true,
              publishedAt: new Date(),
            },
          },
        },
      });

      return NextResponse.json({
        success: true,
        message: "Event published successfully.",
        event: updatedEvent,
        publicUrl: `/events/${event.slug}`,
      });
    }

    if (body.action === "UNPUBLISH") {
      const updatedEvent = await prisma.event.update({
        where: { id },
        data: {
          status: "DRAFT",
          landingPage: {
            update: {
              isPublished: false,
            },
          },
        },
      });

      return NextResponse.json({
        success: true,
        message: "Event unpublished successfully.",
        event: updatedEvent,
      });
    }

    if (body.action === "CLOSE_REGISTRATIONS") {
      const updatedEvent = await prisma.event.update({
        where: { id },
        data: {
          registrationCloseAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        message: "Event registrations closed.",
        event: updatedEvent,
      });
    }

    if (body.action === "CANCEL_EVENT") {
      if (event.status === "CANCELLED") {
        return NextResponse.json(
          { success: false, message: "Event is already cancelled." },
          { status: 400 }
        );
      }

      const updatedEvent = await prisma.event.update({
        where: { id },
        data: {
          status: "CANCELLED",
          registrationCloseAt: new Date(),
          landingPage: {
            update: {
              isPublished: false,
            },
          },
        },
      });

      return NextResponse.json({
        success: true,
        message: "Event cancelled successfully.",
        event: updatedEvent,
      });
    }

    return NextResponse.json(
      { success: false, message: "Invalid publishing action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Publish event error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update event publishing status." },
      { status: 500 }
    );
  }
}
