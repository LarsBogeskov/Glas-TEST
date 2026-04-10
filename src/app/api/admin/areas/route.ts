import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const areas = await prisma.area.findMany({
    include: { _count: { select: { users: true, schedules: true } } },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(areas);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { name, description, releaseDaysBefore } = body;

  const area = await prisma.area.create({
    data: {
      name,
      description: description || null,
      releaseDaysBefore: releaseDaysBefore ?? 3,
    },
  });

  return NextResponse.json(area, { status: 201 });
}
