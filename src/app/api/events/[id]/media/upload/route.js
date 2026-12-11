
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import prisma from "@/lib/prisma";
import supabaseAdmin from "@/lib/supabase-admin";
import { getAuthenticatedOrganization } from "@/lib/auth";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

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

    const event = await prisma.event.findFirst({
      where: {
        id,
        organizationId: organization.id,
      },
      select: { id: true },
    });

    if (!event) {
      return NextResponse.json(
        { success: false, message: "Event not found." },
        { status: 404 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json(
        { success: false, message: "Please select an image." },
        { status: 400 }
      );
    }

    const extension = ALLOWED_TYPES[file.type];

    if (!extension) {
      return NextResponse.json(
        { success: false, message: "Only JPEG, PNG and WebP images are allowed." },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Image must be between 1 byte and 5 MB." },
        { status: 400 }
      );
    }

    const filePath =
      `${organization.id}/${event.id}/${randomUUID()}.${extension}`;

    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabaseAdmin.storage
      .from("event-media")
      .upload(filePath, fileBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Image upload error:", uploadError);

      return NextResponse.json(
        { success: false, message: "Unable to upload image." },
        { status: 500 }
      );
    }

    const { data } = supabaseAdmin.storage
      .from("event-media")
      .getPublicUrl(filePath);

    return NextResponse.json({
      success: true,
      message: "Image uploaded successfully.",
      url: data.publicUrl,
      path: filePath,
    });
  } catch (error) {
    console.error("Upload API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to process image upload." },
      { status: 500 }
    );
  }
}
