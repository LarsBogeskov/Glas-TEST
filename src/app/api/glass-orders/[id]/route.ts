import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "LEADER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const data: Record<string, unknown> = {
    supplier: body.supplier || null,
    supplierFreeText: body.supplierFreeText || null,
    location: body.location || null,
    status: body.status,
  };

  if (body.status === "ORDERED" && !body.orderedAt) {
    data.orderedAt = new Date();
  }
  if (body.status === "ARRIVED" && !body.arrivedAt) {
    data.arrivedAt = new Date();
  }

  const glassOrder = await prisma.glassOrder.update({
    where: { id: params.id },
    data,
  });

  return NextResponse.json(glassOrder);
}
