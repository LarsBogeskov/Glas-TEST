import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const area = await prisma.area.findUnique({ where: { id: params.id } });
  if (!area) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(area);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const area = await prisma.area.update({
    where: { id: params.id },
    data: {
      name: body.name,
      description: body.description || null,
      releaseDaysBefore: body.releaseDaysBefore ?? 3,
    },
  });

  return NextResponse.json(area);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await prisma.area.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
