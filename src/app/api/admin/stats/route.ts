import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [totalUsers, totalEmployees, totalAreas, totalProducts, pendingOrders, todayOrders] =
    await Promise.all([
      prisma.user.count(),
      prisma.employee.count(),
      prisma.area.count(),
      prisma.product.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { date: { gte: today, lt: tomorrow } } }),
    ]);

  return NextResponse.json({
    totalUsers,
    totalEmployees,
    totalAreas,
    totalProducts,
    pendingOrders,
    todayOrders,
  });
}
