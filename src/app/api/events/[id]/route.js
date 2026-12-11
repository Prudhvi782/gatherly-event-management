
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
      include: {
        landingPage: {
          include: {
            sections: {
              orderBy: { position: "asc" },
            },
          },
        },
        registrationForm: {
          include: {
            fields: {
              orderBy: { position: "asc" },
            },
          },
        },
        ticketCategories: true,
        media: true,
        _count: {
          select: {
            registrations: {
              where: {
                status: "CONFIRMED",
              },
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

    return NextResponse.json({ success: true, event });
  } catch (error) {
    console.error("Get event error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch event." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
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

    const existingEvent = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
    });

    if (!existingEvent) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    const allowedFields = [
      "name",
      "description",
      "category",
      "mode",
      "startAt",
      "endAt",
      "venue",
      "location",
      "onlineUrl",
      "organizerName",
      "organizerContact",
      "bannerUrl",
      "logoUrl",
      "maxRegistrations",
      "registrationOpenAt",
      "registrationCloseAt",
    ];

    const data = {};

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        data[field] = body[field];
      }
    }

    for (const field of [
      "name",
      "description",
      "category",
      "organizerName",
      "organizerContact",
    ]) {
      if (data[field] !== undefined) {
        if (typeof data[field] !== "string" || !data[field].trim()) {
          return NextResponse.json(
            { success: false, message: `Invalid ${field}.` },
            { status: 400 }
          );
        }

        data[field] = data[field].trim();
      }
    }

    if (
      data.mode !== undefined &&
      !["ONLINE", "OFFLINE"].includes(data.mode)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid event mode." },
        { status: 400 }
      );
    }

    if (data.startAt !== undefined) {
      data.startAt = new Date(data.startAt);

      if (Number.isNaN(data.startAt.getTime())) {
        return NextResponse.json(
          { success: false, message: "Invalid start date." },
          { status: 400 }
        );
      }
    }

    if (data.endAt !== undefined) {
      data.endAt = new Date(data.endAt);

      if (Number.isNaN(data.endAt.getTime())) {
        return NextResponse.json(
          { success: false, message: "Invalid end date." },
          { status: 400 }
        );
      }
    }

    if (data.registrationOpenAt !== undefined) {
      data.registrationOpenAt = data.registrationOpenAt
        ? new Date(data.registrationOpenAt)
        : null;

      if (
        data.registrationOpenAt &&
        Number.isNaN(data.registrationOpenAt.getTime())
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid registration opening date." },
          { status: 400 }
        );
      }
    }

    if (data.registrationCloseAt !== undefined) {
      data.registrationCloseAt = data.registrationCloseAt
        ? new Date(data.registrationCloseAt)
        : null;

      if (
        data.registrationCloseAt &&
        Number.isNaN(data.registrationCloseAt.getTime())
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid registration closing date." },
          { status: 400 }
        );
      }
    }

    const startAt = data.startAt || existingEvent.startAt;
    const endAt = data.endAt || existingEvent.endAt;

    const registrationStartAt =
      data.registrationOpenAt !== undefined
        ? data.registrationOpenAt
        : existingEvent.registrationOpenAt;

    const registrationEndAt =
      data.registrationCloseAt !== undefined
        ? data.registrationCloseAt
        : existingEvent.registrationCloseAt;

    if (
      registrationStartAt &&
      registrationEndAt &&
      registrationEndAt <= registrationStartAt
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Registration closing date must be after the registration opening date.",
        },
        { status: 400 }
      );
    }

    if (endAt <= startAt) {
      return NextResponse.json(
        { success: false, message: "End date must be after start date." },
        { status: 400 }
      );
    }

    if (
      data.maxRegistrations !== undefined &&
      data.maxRegistrations !== null &&
      (!Number.isInteger(data.maxRegistrations) ||
        data.maxRegistrations < existingEvent.registrationCount)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Maximum registrations cannot be less than existing registrations.",
        },
        { status: 400 }
      );
    }

    const event = await prisma.event.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Event updated successfully.",
      event,
    });
  } catch (error) {
    console.error("Update event error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update event." },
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

    const { id } = await params;

    const result = await prisma.event.deleteMany({
      where: {
        id,
        organizationId: organization.id,
      },
    });

    if (result.count === 0) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Event deleted successfully.",
    });
  } catch (error) {
    console.error("Delete event error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete event." },
      { status: 500 }
    );
  }
}
