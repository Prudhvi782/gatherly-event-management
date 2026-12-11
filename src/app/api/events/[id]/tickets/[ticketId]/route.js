
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

export async function PUT(request, { params }) {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id, ticketId } = await params;
    const body = await request.json();

    const ticket = await prisma.ticketCategory.findFirst({
      where: {
        id: ticketId,
        eventId: id,
        event: { organizationId: organization.id },
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { success: false, message: "Ticket category not found." },
        { status: 404 }
      );
    }

    const data = {};

    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim() ||
        body.name.trim().length > 100
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid ticket name." },
          { status: 400 }
        );
      }

      data.name = body.name.trim();
    }

    if (body.description !== undefined) {
      if (body.description !== null && typeof body.description !== "string") {
        return NextResponse.json(
          { success: false, message: "Invalid description." },
          { status: 400 }
        );
      }

      data.description =
        typeof body.description === "string"
          ? body.description.trim().slice(0, 500)
          : null;
    }

    if (body.capacity !== undefined) {
      if (
        !Number.isInteger(body.capacity) ||
        body.capacity < ticket.soldCount
      ) {
        return NextResponse.json(
          {
            success: false,
            message: `Capacity cannot be less than ${ticket.soldCount} existing registrations.`,
          },
          { status: 400 }
        );
      }

      data.capacity = body.capacity;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Invalid active status." },
          { status: 400 }
        );
      }

      data.isActive = body.isActive;
    }

    const updatedTicket = await prisma.ticketCategory.update({
      where: { id: ticketId },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Ticket category updated successfully.",
      ticket: {
        ...updatedTicket,
        remainingSeats: updatedTicket.capacity - updatedTicket.soldCount,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "Ticket name already exists." },
        { status: 409 }
      );
    }

    console.error("Update ticket error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update ticket category." },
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

    const { id, ticketId } = await params;

    const ticket = await prisma.ticketCategory.findFirst({
      where: {
        id: ticketId,
        eventId: id,
        event: { organizationId: organization.id },
      },
      select: {
        id: true,
        soldCount: true,
      },
    });

    if (!ticket) {
      return NextResponse.json(
        { success: false, message: "Ticket category not found." },
        { status: 404 }
      );
    }

    if (ticket.soldCount > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "This ticket category has registrations. Deactivate it instead of deleting it.",
        },
        { status: 409 }
      );
    }

    await prisma.ticketCategory.delete({
      where: { id: ticketId },
    });

    return NextResponse.json({
      success: true,
      message: "Ticket category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete ticket error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete ticket category." },
      { status: 500 }
    );
  }
}
