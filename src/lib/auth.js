
import { cookies } from "next/headers";
import { createHash } from "node:crypto";
import prisma from "@/lib/prisma";

export async function getAuthenticatedOrganization() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get("session")?.value;

  if (!rawToken) {
    return null;
  }

  const tokenHash = createHash("sha256")
    .update(rawToken)
    .digest("hex");

  const session = await prisma.session.findUnique({
    where: { tokenHash },
    include: {
      organization: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          logoUrl: true,
          isActive: true,
        },
      },
    },
  });

  if (
    !session ||
    session.expiresAt <= new Date() ||
    !session.organization.isActive
  ) {
    if (session) {
      await prisma.session.delete({
        where: { id: session.id },
      });
    }

    return null;
  }

  return session.organization;
}
