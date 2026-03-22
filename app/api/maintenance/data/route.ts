import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const buildingId = searchParams.get("buildingId");

    if (!buildingId) {
      return NextResponse.json({ error: "buildingId required" }, { status: 400 });
    }

    const readings = await prisma.maintenanceReading.findMany({
      where: { buildingId },
      orderBy: { recordedAt: "desc" },
      take: 100,
    });

    return NextResponse.json(readings);
  } catch (error) {
    return NextResponse.json({ error: "שגיאה בטעינת נתונים" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { buildingId, readingType, value, unit, notes } = await req.json();

    if (!buildingId) {
      // Use a default building if none exists
      const building = await prisma.building.findFirst();
      if (!building) {
        return NextResponse.json({ error: "לא נמצא בניין" }, { status: 400 });
      }
    }

    const reading = await prisma.maintenanceReading.create({
      data: {
        buildingId: buildingId || (await prisma.building.findFirst())?.id || "",
        readingType,
        value: parseFloat(value),
        unit,
        notes,
      },
    });

    return NextResponse.json(reading);
  } catch (error) {
    return NextResponse.json({ error: "שגיאה בשמירת נתון" }, { status: 500 });
  }
}
