 // api/balance/balanceId/route.ts

import { getCurrentUser } from "@/lib/session";
import { Role } from "@prisma/client";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

interface EditBody {
  [key: string]: number | string;
  id: string;
}

const allowedRoles = ["ADMIN", "MANAGER"];

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    console.log("Received Data in API:", body); // Debugging

    // Fetch current balance to calculate updated remaining leave
    const currentBalance = await prisma.balances.findUnique({
      where: { id: body.id },
    });

    if (!currentBalance) {
      return new Response("User not found", { status: 404 });
    }

    // Update Leave_Used and recalculate Leave_Available
    const updatedLeave_Used = (currentBalance.Leave_Used ?? 0) + (body.Leave_Used ?? 0);
    const updatedLeave_Available = (currentBalance.Leave_Total ?? 0) - updatedLeave_Used;

    const updatedBalance = await prisma.balances.update({
      where: { id: body.id },
      data: {
        Leave_Used: updatedLeave_Used,
        Leave_Available: updatedLeave_Available, // Automatically updated
      },
    });

    console.log("Updated Balance in DB:", updatedBalance); // Debugging
    return new Response(JSON.stringify(updatedBalance), { status: 200 });
  } catch (error) {
    console.error("Error updating balance:", error);
    return new Response("Failed to update balance", { status: 500 });
  }
}
