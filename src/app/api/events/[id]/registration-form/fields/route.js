
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthenticatedOrganization } from "@/lib/auth";

const allowedTypes = [
  "SHORT_TEXT",
  "LONG_TEXT",
  "EMAIL",
  "PHONE",
  "NUMBER",
  "DROPDOWN",
  "RADIO",
  "CHECKBOX",
  "DATE",
];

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
      typeof body.label !== "string" ||
      !body.label.trim() ||
      body.label.length > 150 ||
      typeof body.fieldKey !== "string" ||
      !/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/.test(body.fieldKey) ||
      !allowedTypes.includes(body.type)
    ) {
      return NextResponse.json(
        { success: false, message: "Provide a valid label, field key, and field type." },
        { status: 400 }
      );
    }

    if (
      body.isRequired !== undefined &&
      typeof body.isRequired !== "boolean"
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid required setting." },
        { status: 400 }
      );
    }

    if (
      ["DROPDOWN", "RADIO", "CHECKBOX"].includes(body.type) &&
      (!Array.isArray(body.options) ||
        body.options.length === 0 ||
        body.options.length > 50 ||
        !body.options.every(
          (option) => typeof option === "string" && option.trim()
        ))
    ) {
      return NextResponse.json(
        { success: false, message: "Provide valid options for this field." },
        { status: 400 }
      );
    }

    const event = await prisma.event.findFirst({
      where: { id, organizationId: organization.id },
      select: { registrationForm: { select: { id: true } } },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    if (!event.registrationForm) {
      return NextResponse.json(
        { success: false, message: "Registration form not found." },
        { status: 404 }
      );
    }

    const lastField = await prisma.registrationField.findFirst({
      where: { formId: event.registrationForm.id },
      orderBy: { position: "desc" },
      select: { position: true },
    });

    const field = await prisma.registrationField.create({
      data: {
        formId: event.registrationForm.id,
        label: body.label.trim(),
        fieldKey: body.fieldKey,
        type: body.type,
        isRequired: body.isRequired ?? false,
        options: body.options ?? undefined,
        config: body.config ?? undefined,
        position: (lastField?.position ?? -1) + 1,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Registration field added successfully.",
        field,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "This field key already exists." },
        { status: 409 }
      );
    }

    console.error("Add registration field error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to add registration field." },
      { status: 500 }
    );
  }
}
