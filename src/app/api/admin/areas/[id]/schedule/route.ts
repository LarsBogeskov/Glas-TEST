import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const schedules = await prisma.areaSchedule.findMany({
    where: { areaId: params.id },
    include: { employee: { select: { id: true, name: true } } },
    orderBy: [{ dayOfWeek: "asc" }, { employee: { name: "asc" } }],
  });

  return NextResponse.json(schedules);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { dayOfWeek, employeeId } = body;

  const schedule = await prisma.areaSchedule.create({
    data: {
      areaId: params.id,
      dayOfWeek,
      employeeId,
    },
  });

  return NextResponse.json(schedule, { status: 201 });
}
