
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
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    const tickets = await prisma.ticketCategory.findMany({
      where: { eventId: id },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({
      success: true,
      tickets: tickets.map((ticket) => ({
        ...ticket,
        remainingSeats: ticket.capacity - ticket.soldCount,
      })),
    });
  } catch (error) {
    console.error("Get tickets error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch ticket categories." },
      { status: 500 }
    );
  }
}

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

    if (
      typeof body.name !== "string" ||
      !body.name.trim() ||
      !Number.isInteger(body.capacity) ||
      body.capacity < 1 ||
      body.name.trim().length > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A valid ticket name and positive capacity are required.",
        },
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

    const ticket = await prisma.ticketCategory.create({
      data: {
        eventId: id,
        name: body.name.trim(),
        description:
          typeof body.description === "string"
            ? body.description.trim().slice(0, 500)
            : null,
        capacity: body.capacity,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Ticket category created successfully.",
        ticket: {
          ...ticket,
          remainingSeats: ticket.capacity - ticket.soldCount,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          message: "This ticket category already exists for the event.",
        },
        { status: 409 }
      );
    }

    console.error("Create ticket error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create ticket category." },
      { status: 500 }
    );
  }
}
