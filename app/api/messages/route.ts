import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET — получить все сообщения
export async function GET() {
  const messages = await prisma.message.findMany({
    include: { user: { select: { id: true, name: true }}},
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(messages);
}

// POST — создать новое сообщение
export async function POST(request: Request) {
  const body = await request.json();
  const { content, channelId, userId } = body;

  const message = await prisma.message.create({
    data: {
      content,
      channelId,
      userId,
    },
    include: { user: { select: { id: true, name: true }}},
  });

  return NextResponse.json(message);
}
