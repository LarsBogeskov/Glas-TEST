import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { orderId, phone, message } = body;

  // SMS placeholder - log the message instead of sending
  console.log(`[SMS PLACEHOLDER] To: ${phone}, Order: ${orderId}, Message: ${message}`);

  // TODO: Replace with actual SMS provider (Twilio, MessageBird, etc.)
  // Example Twilio integration:
  // const twilio = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
  // await twilio.messages.create({ body: message, from: process.env.TWILIO_FROM, to: phone });

  return NextResponse.json({ success: true, placeholder: true });
}
