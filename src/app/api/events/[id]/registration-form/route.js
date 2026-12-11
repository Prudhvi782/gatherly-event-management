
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
      where: { id, organizationId: organization.id },
      select: {
        registrationForm: {
          include: {
            fields: { orderBy: { position: "asc" } },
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

    return NextResponse.json({
      success: true,
      registrationForm: event.registrationForm,
    });
  } catch (error) {
    console.error("Get registration form error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to fetch registration form." },
      { status: 500 }
    );
  }
}

export async function PATCH(request, { params }) {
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

    const data = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { success: false, message: "Invalid form title." },
          { status: 400 }
        );
      }
      data.title = body.title.trim().slice(0, 200);
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Invalid form status." },
          { status: 400 }
        );
      }
      data.isActive = body.isActive;
    }

    const registrationForm = await prisma.registrationForm.update({
      where: { eventId: id },
      data,
      include: {
        fields: { orderBy: { position: "asc" } },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Registration form updated successfully.",
      registrationForm,
    });
  } catch (error) {
    console.error("Update registration form error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update registration form." },
      { status: 500 }
    );
  }
}
