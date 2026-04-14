import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { optimizeRoute } from "@/lib/route-optimizer";
import { geocodeAddress } from "@/lib/geocoding";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "LEADER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const dateStr = body.date;
  const date = new Date(dateStr);
  const dayOfWeek = date.getDay();

  // Get all orders for this date
  const nextDay = new Date(date);
  nextDay.setDate(nextDay.getDate() + 1);

  const orders = await prisma.order.findMany({
    where: {
      date: { gte: date, lt: nextDay },
      status: { not: "CANCELLED" },
    },
    include: { area: true },
  });

  // Get scheduled employees for this day
  const schedules = await prisma.areaSchedule.findMany({
    where: { dayOfWeek },
    include: { employee: true },
  });

  // Remove employees on leave
  const leaves = await prisma.employeeLeave.findMany({
    where: { date },
    select: { employeeId: true },
  });
  const leaveIds = new Set(leaves.map((l) => l.employeeId));

  // Group employees by area
  const areaEmployees: Record<string, string[]> = {};
  for (const schedule of schedules) {
    if (leaveIds.has(schedule.employeeId)) continue;
    if (!areaEmployees[schedule.areaId]) areaEmployees[schedule.areaId] = [];
    if (!areaEmployees[schedule.areaId].includes(schedule.employeeId)) {
      areaEmployees[schedule.areaId].push(schedule.employeeId);
    }
  }

  // Assign unassigned orders to employees based on area
  const employeeOrders: Record<string, string[]> = {};

  for (const order of orders) {
    if (order.employeeId) {
      if (!employeeOrders[order.employeeId]) employeeOrders[order.employeeId] = [];
      employeeOrders[order.employeeId].push(order.id);
      continue;
    }

    // Find employee for this area
    const areaId = order.areaId;
    if (!areaId || !areaEmployees[areaId] || areaEmployees[areaId].length === 0) continue;

    // Round-robin assignment
    const empList = areaEmployees[areaId];
    const counts = empList.map((empId) => (employeeOrders[empId] || []).length);
    const minCount = Math.min(...counts);
    const empId = empList[counts.indexOf(minCount)];

    if (!employeeOrders[empId]) employeeOrders[empId] = [];
    employeeOrders[empId].push(order.id);

    // Update order assignment
    await prisma.order.update({
      where: { id: order.id },
      data: { employeeId: empId, status: "CONFIRMED" },
    });
  }

  // Generate optimized routes per employee
  const routeResults = [];

  for (const [employeeId, orderIds] of Object.entries(employeeOrders)) {
    const empOrders = orders.filter((o) => orderIds.includes(o.id));

    // Geocode addresses
    const locations = await Promise.all(
      empOrders.map(async (order) => {
        const coords = await geocodeAddress(order.address || "");
        return {
          id: order.id,
          lat: coords?.lat || 55.676,
          lng: coords?.lng || 12.568,
        };
      })
    );

    // Optimize route (start from Copenhagen center as default)
    const result = optimizeRoute(55.676, 12.568, locations);

    // Delete existing route for this employee/date
    await prisma.route.deleteMany({
      where: { employeeId, date },
    });

    // Create new route
    const route = await prisma.route.create({
      data: {
        employeeId,
        date,
        totalDistanceKm: result.totalDistanceKm,
        totalDriveTimeMinutes: result.totalDriveTimeMinutes,
        isOptimized: true,
        stops: {
          create: result.orderedLocations.map((loc, idx) => ({
            orderId: loc.id,
            sequence: idx + 1,
            driveTimeFromPrevMinutes: result.legs[idx]?.driveTimeMinutes || 0,
            distanceFromPrevKm: result.legs[idx]?.distanceKm || 0,
          })),
        },
      },
      include: { stops: true },
    });

    routeResults.push(route);
  }

  return NextResponse.json({
    message: `${routeResults.length} ruter genereret`,
    routes: routeResults,
  });
}
