
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { userId, managerId } = await req.json();

    if (!userId || !managerId) {
      return NextResponse.json(
        { error: "User ID and Manager ID are required" },
        { status: 400 }
      );
    }

    // Check if the user and manager exist
    const user = await prisma.user.findUnique({ where: { id: userId } });
    const manager = await prisma.user.findUnique({ where: { id: managerId } });

    if (!user || !manager) {
      return NextResponse.json(
        { error: "User or Manager not found" },
        { status: 404 }
      );
    }

    // Update user with assigned manager
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { assignedManagerId: managerId },
    });

    return NextResponse.json(
      { message: "Manager assigned successfully", user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error assigning manager:", error);
    return NextResponse.json(
      { error: "Failed to assign manager" },
      { status: 500 }
    );
  }
}
