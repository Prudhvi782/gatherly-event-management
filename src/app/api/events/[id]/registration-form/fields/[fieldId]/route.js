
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

export async function PATCH(request, { params }) {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id, fieldId } = await params;
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request body." },
        { status: 400 }
      );
    }

    const data = {};

    if (body.label !== undefined) {
      if (
        typeof body.label !== "string" ||
        !body.label.trim() ||
        body.label.length > 150
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid field label." },
          { status: 400 }
        );
      }

      data.label = body.label.trim();
    }

    if (body.fieldKey !== undefined) {
      if (
        typeof body.fieldKey !== "string" ||
        !/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/.test(body.fieldKey)
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid field key." },
          { status: 400 }
        );
      }

      data.fieldKey = body.fieldKey;
    }

    if (body.type !== undefined) {
      if (!allowedTypes.includes(body.type)) {
        return NextResponse.json(
          { success: false, message: "Invalid field type." },
          { status: 400 }
        );
      }

      data.type = body.type;
    }

    if (body.isRequired !== undefined) {
      if (typeof body.isRequired !== "boolean") {
        return NextResponse.json(
          { success: false, message: "Invalid required setting." },
          { status: 400 }
        );
      }

      data.isRequired = body.isRequired;
    }

    if (body.options !== undefined) {
      if (
        body.options !== null &&
        (!Array.isArray(body.options) ||
          body.options.length > 50 ||
          !body.options.every(
            (option) => typeof option === "string" && option.trim()
          ))
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid field options." },
          { status: 400 }
        );
      }

      data.options = body.options;
    }

    if (body.config !== undefined) {
      if (
        body.config !== null &&
        (typeof body.config !== "object" || Array.isArray(body.config))
      ) {
        return NextResponse.json(
          { success: false, message: "Invalid field configuration." },
          { status: 400 }
        );
      }

      data.config = body.config;
    }

    if (
      body.position !== undefined &&
      (!Number.isInteger(body.position) || body.position < 0)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid field position." },
        { status: 400 }
      );
    }

    const updatedField = await prisma.$transaction(async (tx) => {
      const field = await tx.registrationField.findFirst({
        where: {
          id: fieldId,
          form: {
            event: {
              id,
              organizationId: organization.id,
            },
          },
        },
      });

      if (!field) {
        return null;
      }

      let finalData = { ...data };

      if (body.position !== undefined) {
        const fields = await tx.registrationField.findMany({
          where: { formId: field.formId },
          orderBy: [
            { position: "asc" },
            { createdAt: "asc" },
            { id: "asc" },
          ],
        });

        if (body.position >= fields.length) {
          throw new Error("INVALID_FIELD_POSITION");
        }

        const reorderedFields = fields.filter(
          (item) => item.id !== fieldId
        );

        reorderedFields.splice(body.position, 0, field);

        // Reassign every position to avoid duplicates and gaps.
        for (let index = 0; index < reorderedFields.length; index++) {
          const item = reorderedFields[index];

          await tx.registrationField.update({
            where: { id: item.id },
            data: {
              position: index,
              ...(item.id === fieldId ? finalData : {}),
            },
          });
        }

        return tx.registrationField.findUnique({
          where: { id: fieldId },
        });
      }

      return tx.registrationField.update({
        where: { id: fieldId },
        data: finalData,
      });
    });

    if (!updatedField) {
      return NextResponse.json(
        { success: false, message: "Registration field not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Registration field updated successfully.",
      field: updatedField,
    });
  } catch (error) {
    if (error.message === "INVALID_FIELD_POSITION") {
      return NextResponse.json(
        { success: false, message: "Position is outside the available range." },
        { status: 400 }
      );
    }

    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, message: "This field key already exists." },
        { status: 409 }
      );
    }

    console.error("Update registration field error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update registration field." },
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

    const { id, fieldId } = await params;

    const deleted = await prisma.$transaction(async (tx) => {
      const field = await tx.registrationField.findFirst({
        where: {
          id: fieldId,
          form: {
            event: {
              id,
              organizationId: organization.id,
            },
          },
        },
      });

      if (!field) {
        return false;
      }

      await tx.registrationField.delete({
        where: { id: fieldId },
      });

      const remainingFields = await tx.registrationField.findMany({
        where: { formId: field.formId },
        orderBy: [
          { position: "asc" },
          { createdAt: "asc" },
          { id: "asc" },
        ],
      });

      // Close any gaps left by deleting the field.
      for (let index = 0; index < remainingFields.length; index++) {
        await tx.registrationField.update({
          where: { id: remainingFields[index].id },
          data: { position: index },
        });
      }

      return true;
    });

    if (!deleted) {
      return NextResponse.json(
        { success: false, message: "Registration field not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Registration field deleted successfully.",
    });
  } catch (error) {
    console.error("Delete registration field error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete registration field." },
      { status: 500 }
    );
  }
}
