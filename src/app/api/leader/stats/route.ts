import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "LEADER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dateStr = req.nextUrl.searchParams.get("date");
  if (!dateStr) {
    return NextResponse.json({ error: "Date required" }, { status: 400 });
  }

  const date = new Date(dateStr);
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);

  const employees = await prisma.employee.findMany({
    where: { isActive: true },
    select: { id: true, name: true },
  });

  const stats = await Promise.all(
    employees.map(async (emp) => {
      const orders = await prisma.order.findMany({
        where: {
          employeeId: emp.id,
          date: { gte: date, lt: nextDay },
          status: { not: "CANCELLED" },
        },
        include: { orderLines: true },
      });

      const route = await prisma.route.findUnique({
        where: { employeeId_date: { employeeId: emp.id, date } },
      });

      const totalRevenue = orders.reduce(
        (sum, order) => sum + order.orderLines.reduce((s, line) => s + line.price * line.quantity, 0),
        0
      );

      return {
        employeeId: emp.id,
        employeeName: emp.name,
        totalOrders: orders.length,
        completedOrders: orders.filter((o) => o.status === "COMPLETED").length,
        totalRevenue,
        totalDistanceKm: route?.totalDistanceKm || 0,
        totalDriveTimeMinutes: route?.totalDriveTimeMinutes || 0,
      };
    })
  );

  return NextResponse.json(stats);
}
