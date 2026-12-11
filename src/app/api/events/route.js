
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

export async function POST(request) {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      name,
      description,
      category,
      mode,
      startAt,
      endAt,
      venue,
      location,
      onlineUrl,
      organizerName,
      organizerContact,
      bannerUrl,
      logoUrl,
      maxRegistrations,
      registrationOpenAt,
      registrationCloseAt,
    } = body;

    if (
      typeof name !== "string" ||
      typeof description !== "string" ||
      typeof category !== "string" ||
      typeof mode !== "string" ||
      typeof organizerName !== "string" ||
      typeof organizerContact !== "string" ||
      !name.trim() ||
      !description.trim() ||
      !category.trim() ||
      !organizerName.trim() ||
      !organizerContact.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide all required event details." },
        { status: 400 }
      );
    }

    if (!["ONLINE", "OFFLINE"].includes(mode)) {
      return NextResponse.json(
        { success: false, message: "Invalid event mode." },
        { status: 400 }
      );
    }

    const startDate = new Date(startAt);
    const endDate = new Date(endAt);

    if (
      !startAt ||
      !endAt ||
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid event dates." },
        { status: 400 }
      );
    }

    if (
      mode === "OFFLINE" &&
      (typeof venue !== "string" || !venue.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Venue is required for offline events." },
        { status: 400 }
      );
    }

    if (
      mode === "ONLINE" &&
      (typeof onlineUrl !== "string" || !onlineUrl.trim())
    ) {
      return NextResponse.json(
        { success: false, message: "Online event URL is required." },
        { status: 400 }
      );
    }

    if (
      maxRegistrations !== undefined &&
      maxRegistrations !== null &&
      (!Number.isInteger(maxRegistrations) || maxRegistrations < 1)
    ) {
      return NextResponse.json(
        { success: false, message: "Maximum registrations must be a positive number." },
        { status: 400 }
      );
    }

    const registrationStartDate = registrationOpenAt
      ? new Date(registrationOpenAt)
      : null;

    const registrationEndDate = registrationCloseAt
      ? new Date(registrationCloseAt)
      : null;

    if (
      (registrationOpenAt && Number.isNaN(registrationStartDate.getTime())) ||
      (registrationCloseAt && Number.isNaN(registrationEndDate.getTime()))
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide valid registration dates." },
        { status: 400 }
      );
    }

    if (
      registrationStartDate &&
      registrationEndDate &&
      registrationEndDate <= registrationStartDate
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Registration end date must be after the registration start date.",
        },
        { status: 400 }
      );
    }

    const slug = `${name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${crypto.randomUUID().slice(0, 8)}`;

    const event = await prisma.event.create({
      data: {
        organizationId: organization.id,
        name: name.trim(),
        slug,
        description: description.trim(),
        category: category.trim(),
        mode,
        startAt: startDate,
        endAt: endDate,
        venue: venue?.trim() || null,
        location: location?.trim() || null,
        onlineUrl: onlineUrl?.trim() || null,
        organizerName: organizerName.trim(),
        organizerContact: organizerContact.trim(),
        bannerUrl: bannerUrl || null,
        logoUrl: logoUrl || null,
        maxRegistrations: maxRegistrations ?? null,
        registrationOpenAt: registrationStartDate,
        registrationCloseAt: registrationEndDate,
        landingPage: {
          create: {},
        },
        registrationForm: {
          create: {
            fields: {
              create: [
                {
                  label: "Full Name",
                  fieldKey: "fullName",
                  type: "SHORT_TEXT",
                  isRequired: true,
                  position: 0,
                },
                {
                  label: "Email",
                  fieldKey: "email",
                  type: "EMAIL",
                  isRequired: true,
                  position: 1,
                },
                {
                  label: "Phone",
                  fieldKey: "phone",
                  type: "PHONE",
                  isRequired: false,
                  position: 2,
                },
              ],
            },
          },
        },
      },
      include: {
        landingPage: true,
        registrationForm: {
          include: {
            fields: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Event created successfully.",
        event,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create event error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create event." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const events = await prisma.event.findMany({
      where: {
        organizationId: organization.id,
      },
      include: {
        ticketCategories: true,
        _count: {
          select: {
            registrations: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    console.error("Get events error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch events." },
      { status: 500 }
    );
  }
}
