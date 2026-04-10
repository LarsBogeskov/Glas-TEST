import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      customer: { select: { name: true, companyName: true, phone: true, email: true } },
      employee: { select: { name: true, phone: true } },
      area: { select: { name: true } },
      orderLines: { include: { product: true } },
      glassOrder: true,
    },
  });

  if (!order) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(order);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "LEADER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const order = await prisma.order.update({
    where: { id: params.id },
    data: {
      employeeId: body.employeeId,
      status: body.status,
      date: body.date ? new Date(body.date) : undefined,
      timeSlot: body.timeSlot,
      notes: body.notes,
    },
  });

  return NextResponse.json(order);
}
