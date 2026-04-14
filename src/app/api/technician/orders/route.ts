import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "TECHNICIAN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dateStr = req.nextUrl.searchParams.get("date");
  if (!dateStr) {
    return NextResponse.json({ error: "Date required" }, { status: 400 });
  }

  const date = new Date(dateStr);
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);

  // Find employee record for this user
  const employee = await prisma.employee.findUnique({
    where: { userId: session.user.id },
  });

  if (!employee) {
    return NextResponse.json([]);
  }

  const orders = await prisma.order.findMany({
    where: {
      employeeId: employee.id,
      date: { gte: date, lt: nextDay },
      status: { not: "CANCELLED" },
    },
    include: {
      customer: { select: { name: true, companyName: true, phone: true } },
      orderLines: { include: { product: true } },
      glassOrder: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(orders);
}
