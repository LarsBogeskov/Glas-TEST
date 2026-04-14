import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "LEADER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const glassOrders = await prisma.glassOrder.findMany({
    include: {
      order: {
        select: {
          id: true,
          date: true,
          licensePlate: true,
          carInfo: true,
          customer: { select: { name: true, companyName: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(glassOrders);
}
