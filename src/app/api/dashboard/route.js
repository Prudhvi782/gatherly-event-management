
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

export async function GET() {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const now = new Date();

    const [
      totalEvents,
      activeEvents,
      upcomingEvents,
      pastEvents,
      totalRegistrations,
      recentRegistrations,
    ] = await Promise.all([
      prisma.event.count({
        where: { organizationId: organization.id },
      }),

      prisma.event.count({
        where: {
          organizationId: organization.id,
          status: "PUBLISHED",
        },
      }),

      prisma.event.count({
        where: {
          organizationId: organization.id,
          startAt: { gt: now },
          status: { not: "CANCELLED" },
        },
      }),

      prisma.event.count({
        where: {
          organizationId: organization.id,
          endAt: { lt: now },
        },
      }),

      prisma.registration.count({
        where: {
          event: { organizationId: organization.id },
          status: "CONFIRMED",
        },
      }),

      prisma.registration.findMany({
        where: {
          event: { organizationId: organization.id },
          status: "CONFIRMED",
        },
        orderBy: { registeredAt: "desc" },
        take: 5,
        select: {
          id: true,
          registrationCode: true,
          fullName: true,
          email: true,
          registeredAt: true,
          event: {
            select: {
              id: true,
              name: true,
            },
          },
          ticketCategory: {
            select: {
              name: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      dashboard: {
        totalEvents,
        activeEvents,
        upcomingEvents,
        pastEvents,
        totalRegistrations,
        recentRegistrations,
      },
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
