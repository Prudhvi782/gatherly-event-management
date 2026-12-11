
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request, { params }) {
  try {
    const { slug } = await params;

    const event = await prisma.event.findFirst({
      where: {
        slug,
        status: "PUBLISHED",
        landingPage: {
          isPublished: true,
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        category: true,
        mode: true,
        startAt: true,
        endAt: true,
        venue: true,
        location: true,
        onlineUrl: true,
        organizerName: true,
        organizerContact: true,
        bannerUrl: true,
        logoUrl: true,
        registrationOpenAt: true,
        registrationCloseAt: true,
        maxRegistrations: true,
        registrationCount: true,
        landingPage: {
          select: {
            template: true,
            heading: true,
            description: true,
            highlights: true,
            theme: true,
            sections: {
              where: { isVisible: true },
              orderBy: { position: "asc" },
            },
          },
        },
        registrationForm: {
          select: {
            title: true,
            isActive: true,
            fields: {
              orderBy: { position: "asc" },
              select: {
                id: true,
                label: true,
                fieldKey: true,
                type: true,
                isRequired: true,
                options: true,
                config: true,
                position: true,
              },
            },
          },
        },
        ticketCategories: {
          where: { isActive: true },
          select: {
            id: true,
            name: true,
            description: true,
            capacity: true,
            soldCount: true,
          },
        },
        media: {
          orderBy: { position: "asc" },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    const now = new Date();

    const registrationOpen =
      (!event.registrationOpenAt || now >= event.registrationOpenAt) &&
      (!event.registrationCloseAt || now < event.registrationCloseAt) &&
      (!event.maxRegistrations ||
        event.registrationCount < event.maxRegistrations) &&
      now < event.startAt &&
      event.registrationForm?.isActive === true;

    return NextResponse.json({
      success: true,
      event: {
        ...event,
        registrationOpen,
        remainingRegistrations:
          event.maxRegistrations === null
            ? null
            : Math.max(
                0,
                event.maxRegistrations - event.registrationCount
              ),
        ticketCategories: event.ticketCategories.map((ticket) => ({
          ...ticket,
          remainingSeats: Math.max(
            0,
            ticket.capacity - ticket.soldCount
          ),
        })),
      },
    });
  } catch (error) {
    console.error("Public event error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch event." },
      { status: 500 }
    );
  }
}
