
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

function escapeCSV(value) {
  let text =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);

  // Prevent spreadsheet formula injection.
  if (/^[\s]*[=+\-@]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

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
      select: {
        id: true,
        name: true,
      },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    const registrations = await prisma.registration.findMany({
      where: { eventId: id },
      include: {
        ticketCategory: {
          select: { name: true },
        },
        answers: {
          orderBy: { createdAt: "asc" },
        },
      },
      orderBy: { registeredAt: "desc" },
    });

    // These fields already have standard CSV columns.
    const standardFieldKeys = new Set([
      "fullName",
      "email",
      "phone",
    ]);

    // Collect unique custom fields without duplicating standard fields.
    const customFields = [];
    const seenFieldKeys = new Set();

    for (const registration of registrations) {
      for (const answer of registration.answers) {
        if (
          standardFieldKeys.has(answer.fieldKey) ||
          seenFieldKeys.has(answer.fieldKey)
        ) {
          continue;
        }

        seenFieldKeys.add(answer.fieldKey);

        customFields.push({
          fieldKey: answer.fieldKey,
          label: answer.fieldLabel,
        });
      }
    }

    const headers = [
      "Registration ID",
      "Participant Name",
      "Email",
      "Phone",
      "Ticket Category",
      "Status",
      "Registration Date",
      ...customFields.map((field) => field.label),
    ];

    const rows = registrations.map((registration) => {
      const answerMap = new Map(
        registration.answers.map((answer) => [
          answer.fieldKey,
          answer.value,
        ])
      );

      return [
        registration.registrationCode,
        registration.fullName,
        registration.email,
        registration.phone,
        registration.ticketCategory.name,
        registration.status,
        registration.registeredAt.toISOString(),
        ...customFields.map(
          (field) => answerMap.get(field.fieldKey) ?? ""
        ),
      ];
    });

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    return new Response(`\uFEFF${csv}`, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="event-${id}-registrations.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Export registrations error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to export registrations." },
      { status: 500 }
    );
  }
}
