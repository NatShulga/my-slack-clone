import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET — получить список каналов
export async function GET() {
  const channels = await prisma.channel.findMany({
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(channels);
}

// POST — создать канал
export async function POST(request: Request) {
  const { name } = await request.json();

  // "Мой Канал " -> "мой-канал"
  const clean = String(name ?? "").trim().toLowerCase().replace(/\s+/g, "-");

  if (!clean) {
    return NextResponse.json({ error: "Название пустое" }, { status: 400 });
  }

  const exists = await prisma.channel.findUnique({ where: { name: clean } });
  if (exists) {
    return NextResponse.json({ error: "Такой канал уже есть" }, { status: 409 });
  }

  const channel = await prisma.channel.create({ data: { name: clean } });
  return NextResponse.json(channel);
}
