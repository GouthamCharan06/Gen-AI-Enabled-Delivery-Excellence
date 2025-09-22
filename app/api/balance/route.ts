import { getCurrentUser } from "@/lib/session";
import { Role } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

type SubmittedCredits = {
  WFH: number;
  Leave: number;
  email: string;
  year: string;
  name: string;
};

const allowedRoles = ["ADMIN", "MANAGER"];

export async function POST(req: NextRequest) {
  const loggedInUser = await getCurrentUser();
  if (!allowedRoles.includes(loggedInUser?.role as Role)) {
    throw new Error("You are not permitted to perform this action");
  }

  try {
    const body = await req.json();
    console.log("Received Data:", body); // 

    const { email, year, name } = body;
    const WFH = body["WFH/PTO"] ?? body.WFH; // ✅ Bracket notation fixes error
    const Leave = body.Leave;

    console.log("Mapped Data:", { email, year, name, WFH, Leave });

    // Calculate the available balances
    const WFH_Available = WFH - (body.WFH_Used ?? 0);
    const Leave_Available = Leave - (body.Leave_Used ?? 0);

    const updatedBalance = await prisma.balances.upsert({
      where: { email_year: { email, year } },
      update: {
        WFH_Total: WFH,
        Leave_Total: Leave,
        WFH_Available,  // Updated available balance
        Leave_Available, // Updated available balance
      },
      create: {
        name,
        email,
        year,
        WFH_Total: WFH,
        Leave_Total: Leave,
        WFH_Available,  // Set initial available balance
        Leave_Available, // Set initial available balance
      },
    });

    return NextResponse.json({ message: "Success", data: updatedBalance }, { status: 200 });
  } catch (error) {
    console.error("Error updating balance:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
