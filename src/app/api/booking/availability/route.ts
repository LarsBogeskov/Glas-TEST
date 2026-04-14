import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const dateStr = req.nextUrl.searchParams.get("date");
  if (!dateStr) {
    return NextResponse.json({ error: "Date required" }, { status: 400 });
  }

  const date = new Date(dateStr);
  const dayOfWeek = date.getDay();

  // Get customer's area
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { areaId: true },
  });

  const areaId = user?.areaId;

  // Calculate days until date
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysUntil = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  // Get areas to check: customer's area + released areas
  const areaIds: string[] = [];

  if (areaId) {
    areaIds.push(areaId);
  }

  // Find areas where time slots should be released (releaseDaysBefore)
  const releasedAreas = await prisma.area.findMany({
    where: {
      releaseDaysBefore: { gte: daysUntil },
      id: { not: areaId || undefined },
    },
    select: { id: true },
  });

  areaIds.push(...releasedAreas.map((a) => a.id));

  // Count available technicians in these areas on this day
  const scheduledEmployees = await prisma.areaSchedule.findMany({
    where: {
      areaId: { in: areaIds.length > 0 ? areaIds : undefined },
      dayOfWeek,
    },
    select: { employeeId: true },
  });

  const employeeIds = [...new Set(scheduledEmployees.map((s) => s.employeeId))];

  // Remove employees on leave
  const leaves = await prisma.employeeLeave.findMany({
    where: {
      employeeId: { in: employeeIds },
      date,
    },
    select: { employeeId: true },
  });

  const leaveEmployeeIds = new Set(leaves.map((l) => l.employeeId));
  const availableEmployees = employeeIds.filter((id) => !leaveEmployeeIds.has(id));

  // Count existing orders per time slot
  const existingOrders = await prisma.order.findMany({
    where: {
      date,
      status: { not: "CANCELLED" },
    },
    select: { timeSlot: true },
  });

  const slotCounts: Record<string, number> = {};
  for (const order of existingOrders) {
    slotCounts[order.timeSlot] = (slotCounts[order.timeSlot] || 0) + 1;
  }

  // Each employee can handle roughly 2 tasks per slot (morning, forenoon, afternoon)
  // Full day counts as occupying all slots
  const capacity = availableEmployees.length;
  const slotsPerEmployee = 2;

  const allSlots = ["MORNING", "FORENOON", "AFTERNOON", "FULL_DAY", "CUSTOM"];
  const availableSlots = allSlots.filter((slot) => {
    if (slot === "CUSTOM") return capacity > 0;
    const used = slotCounts[slot] || 0;
    const fullDayUsed = slotCounts["FULL_DAY"] || 0;
    return used + fullDayUsed < capacity * slotsPerEmployee;
  });

  return NextResponse.json({
    date: dateStr,
    availableSlots,
    capacity,
    availableEmployees: availableEmployees.length,
  });
}
