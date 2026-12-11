
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

export async function GET(request) {
    try {
        const organization = await getAuthenticatedOrganization();

        if (!organization) {
            return NextResponse.json(
                { success: false, message: "Unauthorized." },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);

        const search = searchParams.get("search")?.trim() || "";
        const ticketCategoryId = searchParams.get("ticketCategoryId");
        const status = searchParams.get("status");
        const eventId = searchParams.get("eventId");
        const from = searchParams.get("from");
        const to = searchParams.get("to");

        const page = Math.max(1, Number(searchParams.get("page")) || 1);
        const limit = Math.min(
            100,
            Math.max(1, Number(searchParams.get("limit")) || 20)
        );

        const where = {
            event: {
                organizationId: organization.id,
                ...(eventId && { id: eventId }),
            },
            ...(search && {
                OR: [
                    { fullName: { contains: search, mode: "insensitive" } },
                    { email: { contains: search, mode: "insensitive" } },
                    { phone: { contains: search, mode: "insensitive" } },
                    { registrationCode: { contains: search, mode: "insensitive" } },
                ],
            }),
            ...(ticketCategoryId && { ticketCategoryId }),
            ...(status && ["CONFIRMED", "CANCELLED"].includes(status) && { status }),
            ...(from || to
                ? {
                    registeredAt: {
                        ...(from && !Number.isNaN(Date.parse(from)) && {
                            gte: new Date(from),
                        }),
                        ...(to && !Number.isNaN(Date.parse(to)) && {
                            lte: new Date(to),
                        }),
                    },
                }
                : {}),
        };

        const [registrations, total, events, ticketCategories] =
            await prisma.$transaction([
                prisma.registration.findMany({
                    where,
                    include: {
                        event: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                        ticketCategory: {
                            select: {
                                id: true,
                                name: true,
                            },
                        },
                    },
                    orderBy: {
                        registeredAt: "desc",
                    },
                    skip: (page - 1) * limit,
                    take: limit,
                }),

                prisma.registration.count({ where }),

                prisma.event.findMany({
                    where: {
                        organizationId: organization.id,
                    },
                    select: {
                        id: true,
                        name: true,
                    },
                    orderBy: {
                        createdAt: "desc",
                    },
                }),

                prisma.ticketCategory.findMany({
                    where: {
                        event: {
                            organizationId: organization.id,
                        },
                    },
                    select: {
                        id: true,
                        name: true,
                        eventId: true,
                    },
                    orderBy: {
                        name: "asc",
                    },
                }),
            ]);

        return NextResponse.json({
            success: true,
            registrations,
            events,
            ticketCategories,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Global registrations error:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch registrations.",
            },
            { status: 500 }
        );
    }
}
