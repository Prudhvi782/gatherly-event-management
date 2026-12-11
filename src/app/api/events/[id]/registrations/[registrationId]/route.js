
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

    const { id, registrationId } = await params;

    const registration = await prisma.registration.findFirst({
      where: {
        id: registrationId,
        eventId: id,
        event: {
          organizationId: organization.id,
        },
      },
      include: {
        ticketCategory: true,
        answers: {
          orderBy: { createdAt: "asc" },
        },
        event: {
          select: {
            id: true,
            name: true,
            startAt: true,
            endAt: true,
            slug: true,
          },
        },
      },
    });

    if (!registration) {
      return NextResponse.json(
        { success: false, message: "Registration not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      registration,
    });
  } catch (error) {
    console.error("Get registration details error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch registration details." },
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

    const { id, registrationId } = await params;
    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    if (
      !body ||
      typeof body !== "object" ||
      !["CONFIRMED", "CANCELLED"].includes(body.status)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid registration status." },
        { status: 400 }
      );
    }

    const registration = await prisma.$transaction(async (tx) => {
      const existing = await tx.registration.findFirst({
        where: {
          id: registrationId,
          eventId: id,
          event: {
            organizationId: organization.id,
          },
        },
      });

      if (!existing) {
        return null;
      }

      if (existing.status === body.status) {
        return tx.registration.findUnique({
          where: { id: registrationId },
          include: {
            ticketCategory: true,
            answers: true,
          },
        });
      }

      if (body.status === "CANCELLED") {
        // Change status only if it is still CONFIRMED.
        const statusUpdate = await tx.registration.updateMany({
          where: {
            id: registrationId,
            eventId: id,
            status: "CONFIRMED",
          },
          data: {
            status: "CANCELLED",
          },
        });

        if (statusUpdate.count !== 1) {
          throw new Error("REGISTRATION_STATUS_CHANGED");
        }

        // Release one ticket seat.
        const ticketUpdate = await tx.ticketCategory.updateMany({
          where: {
            id: existing.ticketCategoryId,
            soldCount: { gt: 0 },
          },
          data: {
            soldCount: { decrement: 1 },
          },
        });

        if (ticketUpdate.count !== 1) {
          throw new Error("COUNTER_UPDATE_FAILED");
        }

        // Release one event seat.
        const eventUpdate = await tx.event.updateMany({
          where: {
            id,
            organizationId: organization.id,
            registrationCount: { gt: 0 },
          },
          data: {
            registrationCount: { decrement: 1 },
          },
        });

        if (eventUpdate.count !== 1) {
          throw new Error("COUNTER_UPDATE_FAILED");
        }
      } else {
        // Read current capacity inside the transaction.
        const ticket = await tx.ticketCategory.findFirst({
          where: {
            id: existing.ticketCategoryId,
            eventId: id,
          },
        });

        const event = await tx.event.findFirst({
          where: {
            id,
            organizationId: organization.id,
          },
        });

        if (!ticket || !event || !ticket.isActive) {
          throw new Error("CAPACITY_REACHED");
        }

        // Reserve a ticket seat only if capacity remains.
        const ticketUpdate = await tx.ticketCategory.updateMany({
          where: {
            id: ticket.id,
            eventId: id,
            isActive: true,
            soldCount: { lt: ticket.capacity },
          },
          data: {
            soldCount: { increment: 1 },
          },
        });

        if (ticketUpdate.count !== 1) {
          throw new Error("CAPACITY_REACHED");
        }

        // Reserve an event seat only if capacity remains.
        const eventConditions = [
          {
            registrationCount: event.registrationCount,
          },
        ];

        if (event.maxRegistrations !== null) {
          eventConditions.push({
            registrationCount: { lt: event.maxRegistrations },
          });
        }

        const eventUpdate = await tx.event.updateMany({
          where: {
            id,
            organizationId: organization.id,
            AND: eventConditions,
          },
          data: {
            registrationCount: { increment: 1 },
          },
        });

        if (eventUpdate.count !== 1) {
          throw new Error("CAPACITY_REACHED");
        }

        // Confirm only if the registration is still cancelled.
        const statusUpdate = await tx.registration.updateMany({
          where: {
            id: registrationId,
            eventId: id,
            status: "CANCELLED",
          },
          data: {
            status: "CONFIRMED",
          },
        });

        if (statusUpdate.count !== 1) {
          throw new Error("REGISTRATION_STATUS_CHANGED");
        }
      }

      return tx.registration.findUnique({
        where: { id: registrationId },
        include: {
          ticketCategory: true,
          answers: true,
        },
      });
    });

    if (!registration) {
      return NextResponse.json(
        { success: false, message: "Registration not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Registration status updated successfully.",
      registration,
    });
  } catch (error) {
    if (error.message === "CAPACITY_REACHED") {
      return NextResponse.json(
        {
          success: false,
          message: "There is not enough capacity to confirm this registration.",
        },
        { status: 409 }
      );
    }

    if (error.message === "REGISTRATION_STATUS_CHANGED") {
      return NextResponse.json(
        {
          success: false,
          message: "Registration status has changed. Please refresh and try again.",
        },
        { status: 409 }
      );
    }

    console.error("Update registration error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update registration." },
      { status: 500 }
    );
  }
}
