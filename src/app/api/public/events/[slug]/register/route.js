
import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import prisma from "@/lib/prisma";

export async function POST(request, { params }) {
  try {
    const { slug } = await params;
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
      Array.isArray(body) ||
      typeof body.ticketCategoryId !== "string" ||
      !body.ticketCategoryId.trim() ||
      !body.answers ||
      typeof body.answers !== "object" ||
      Array.isArray(body.answers)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide a ticket and registration answers.",
        },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const now = new Date();

      const event = await tx.event.findFirst({
        where: {
          slug,
          status: "PUBLISHED",
          landingPage: { isPublished: true },
        },
        include: {
          registrationForm: {
            include: {
              fields: { orderBy: { position: "asc" } },
            },
          },
        },
      });

      if (!event || !event.registrationForm?.isActive) {
        throw new Error("EVENT_NOT_AVAILABLE");
      }

      if (
        (event.registrationOpenAt && now < event.registrationOpenAt) ||
        (event.registrationCloseAt && now >= event.registrationCloseAt) ||
        now >= event.startAt
      ) {
        throw new Error("REGISTRATION_CLOSED");
      }

      const ticket = await tx.ticketCategory.findFirst({
        where: {
          id: body.ticketCategoryId,
          eventId: event.id,
          isActive: true,
        },
      });

      if (!ticket) {
        throw new Error("INVALID_TICKET");
      }

      const answers = body.answers;
      const fields = event.registrationForm.fields;

      const allowedKeys = new Set(fields.map((field) => field.fieldKey));

      for (const key of Object.keys(answers)) {
        if (!allowedKeys.has(key)) {
          throw new Error("UNEXPECTED_FIELD");
        }
      }

      for (const field of fields) {
        const value = answers[field.fieldKey];

        if (
          field.isRequired &&
          (value === undefined ||
            value === null ||
            (typeof value === "string" && !value.trim()) ||
            (Array.isArray(value) && value.length === 0))
        ) {
          throw new Error(`REQUIRED_FIELD:${field.label}`);
        }

        if (value === undefined || value === null || value === "") {
          continue;
        }

        if (
          ["SHORT_TEXT", "LONG_TEXT", "EMAIL", "PHONE", "DATE"].includes(
            field.type
          ) &&
          typeof value !== "string"
        ) {
          throw new Error(`INVALID_FIELD:${field.label}`);
        }

        if (
          field.type === "NUMBER" &&
          (typeof value !== "number" || !Number.isFinite(value))
        ) {
          throw new Error(`INVALID_FIELD:${field.label}`);
        }

        if (
          ["DROPDOWN", "RADIO"].includes(field.type) &&
          (typeof value !== "string" ||
            !Array.isArray(field.options) ||
            !field.options.includes(value))
        ) {
          throw new Error(`INVALID_FIELD:${field.label}`);
        }

        if (
          field.type === "CHECKBOX" &&
          (!Array.isArray(value) ||
            !Array.isArray(field.options) ||
            !value.every(
              (item) =>
                typeof item === "string" && field.options.includes(item)
            ) ||
            new Set(value).size !== value.length)
        ) {
          throw new Error(`INVALID_FIELD:${field.label}`);
        }

        if (
          ["SHORT_TEXT", "LONG_TEXT", "EMAIL", "PHONE"].includes(field.type) &&
          (value.length > (field.type === "LONG_TEXT" ? 10000 : 500) ||
            (["SHORT_TEXT", "LONG_TEXT"].includes(field.type) &&
              !value.trim()))
        ) {
          throw new Error(`INVALID_FIELD:${field.label}`);
        }

        if (
          field.type === "EMAIL" &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
        ) {
          throw new Error("INVALID_EMAIL");
        }

        if (
          field.type === "PHONE" &&
          !/^\+?[1-9]\d{6,14}$/.test(value.trim().replace(/[\s()-]/g, ""))
        ) {
          throw new Error(`INVALID_FIELD:${field.label}`);
        }

        if (
          field.type === "DATE" &&
          (!/^\d{4}-\d{2}-\d{2}$/.test(value) ||
            Number.isNaN(Date.parse(`${value}T00:00:00Z`)) ||
            new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value)
        ) {
          throw new Error(`INVALID_FIELD:${field.label}`);
        }
      }

      const fullName = answers.fullName;
      const email =
        typeof answers.email === "string"
          ? answers.email.trim().toLowerCase()
          : "";
      const phone =
        typeof answers.phone === "string"
          ? answers.phone.trim()
          : null;

      if (
        typeof fullName !== "string" ||
        !fullName.trim() ||
        fullName.trim().length > 150 ||
        !email ||
        email.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        (phone && phone.length > 20)
      ) {
        throw new Error("INVALID_PARTICIPANT_DETAILS");
      }

      // Reserve one event seat without allowing concurrent overbooking.
      const eventConditions = [
        { registrationCount: event.registrationCount },
        {
          OR: [
            { registrationOpenAt: null },
            { registrationOpenAt: { lte: now } },
          ],
        },
        {
          OR: [
            { registrationCloseAt: null },
            { registrationCloseAt: { gt: now } },
          ],
        },
        { startAt: { gt: now } },
      ];

      if (event.maxRegistrations !== null) {
        eventConditions.push({
          registrationCount: { lt: event.maxRegistrations },
        });
      }

      const eventReservation = await tx.event.updateMany({
        where: {
          id: event.id,
          status: "PUBLISHED",
          AND: eventConditions,
        },
        data: {
          registrationCount: { increment: 1 },
        },
      });

      if (eventReservation.count !== 1) {
        throw new Error("EVENT_CAPACITY_REACHED");
      }

      // Reserve one ticket seat without allowing concurrent overbooking.
      const ticketReservation = await tx.ticketCategory.updateMany({
        where: {
          id: ticket.id,
          eventId: event.id,
          isActive: true,
          soldCount: { lt: ticket.capacity },
        },
        data: {
          soldCount: { increment: 1 },
        },
      });

      if (ticketReservation.count !== 1) {
        throw new Error("TICKET_SOLD_OUT");
      }

      const registration = await tx.registration.create({
        data: {
          registrationCode: `EVT-${randomBytes(8).toString("hex").toUpperCase()}`,
          eventId: event.id,
          ticketCategoryId: ticket.id,
          fullName: fullName.trim(),
          email,
          phone: phone || null,
          answers: {
            create: fields
              .filter((field) => {
                const value = answers[field.fieldKey];

                return (
                  value !== undefined &&
                  value !== null &&
                  value !== ""
                );
              })
              .map((field) => ({
                fieldId: field.id,
                fieldLabel: field.label,
                fieldKey: field.fieldKey,
                value: answers[field.fieldKey],
              })),
          },
        },
        select: {
          id: true,
          registrationCode: true,
          fullName: true,
          email: true,
          registeredAt: true,
          ticketCategory: {
            select: {
              name: true,
            },
          },
        },
      });

      return registration;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration completed successfully.",
        registration: result,
      },
      { status: 201 }
    );
  } catch (error) {
    const messages = {
      EVENT_NOT_AVAILABLE: "This event is not available for registration.",
      REGISTRATION_CLOSED: "Registration is currently closed.",
      INVALID_TICKET: "Please select a valid ticket category.",
      EVENT_CAPACITY_REACHED: "The event has reached its registration limit.",
      TICKET_SOLD_OUT: "The selected ticket category is sold out.",
      INVALID_EMAIL: "Please enter a valid email address.",
      INVALID_PARTICIPANT_DETAILS:
        "Please provide valid name and email details.",
      UNEXPECTED_FIELD: "The registration form contains an unexpected field.",
    };

    if (error.message.startsWith("REQUIRED_FIELD:")) {
      return NextResponse.json(
        {
          success: false,
          message: `${error.message.split(":")[1]} is required.`,
        },
        { status: 400 }
      );
    }

    if (error.message.startsWith("INVALID_FIELD:")) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid value for ${error.message.split(":")[1]}.`,
        },
        { status: 400 }
      );
    }

    if (messages[error.message]) {
      return NextResponse.json(
        { success: false, message: messages[error.message] },
        { status: 400 }
      );
    }

    console.error("Participant registration error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
