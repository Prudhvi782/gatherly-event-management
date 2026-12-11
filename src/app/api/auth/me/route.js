
import { NextResponse } from "next/server";
import { getAuthenticatedOrganization } from "@/lib/auth";

export async function GET() {
  try {
    const organization = await getAuthenticatedOrganization();

    if (!organization) {
      return NextResponse.json(
        {
          success: false,
          message: "Not authenticated.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      organization,
    });
  } catch (error) {
    console.error("Authentication check error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify authentication.",
      },
      { status: 500 }
    );
  }
}
