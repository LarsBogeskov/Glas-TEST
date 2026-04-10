import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session || !["ADMIN", "LEADER"].includes(session.user.role)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  const leave = await prisma.employeeLeave.create({
    data: {
      employeeId: params.id,
      date: new Date(body.date),
      type: body.type,
      note: body.note || null,
    },
  });

  return NextResponse.json(leave, { status: 201 });
}
