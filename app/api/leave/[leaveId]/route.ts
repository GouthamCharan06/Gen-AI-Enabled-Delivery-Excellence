import calculateAndUpdateBalances from "@/lib/calculateBalances";
import { getCurrentUser } from "@/lib/session";
import { LeaveStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

type EditBody = {
  notes: string;
  status: LeaveStatus;
  id: string;
  days: number;
  type: string;
  year: string;
  email: string;
  user: string;
  startDate: string;
};

export async function PATCH(req: Request) {
  const loggedInUser = await getCurrentUser();

  if (!loggedInUser || (loggedInUser?.role !== "ADMIN" && loggedInUser?.role !== "MANAGER")) {
    return NextResponse.json({ error: "You are not permitted to perform this action" }, { status: 403 });
  }

  try {
    const body: EditBody = await req.json();
    const { notes, status, id, days, type, year, email, user, startDate } = body;

    console.log("Incoming PATCH request:", body);

    if (!id) {
      console.error("Missing ID in request");
      return NextResponse.json({ error: "Invalid request: ID is missing" }, { status: 400 });
    }

    const leave = await prisma.leave.findUnique({
      where: { id },
    });

    console.log("Leave Record: ",leave)

    if (!leave) {
      console.error("Leave record not found for ID:", id);
      return NextResponse.json({ error: "Leave not found" }, { status: 404 });
    }

    const updatedAt = new Date().toISOString();
    const Manager = loggedInUser.name;

    // Update balances and events when approved
    if (status === LeaveStatus.APPROVED) {
      try {
        await calculateAndUpdateBalances(email, year, type, days);
      } catch (balanceError: unknown) {
        return NextResponse.json({ error: "Error updating balances", details: balanceError instanceof Error ? balanceError.message : String(balanceError) }, { status: 500 });
      }

      try {
        await prisma.events.create({
          data: {
            startDate,
            title: `${user} on Leave`,
            description: `For ${days} days`,
          },
        });
      } catch (eventError: unknown) {
        return NextResponse.json({ error: "Error creating event", details: eventError instanceof Error ? eventError.message : String(eventError) }, { status: 500 });
      }
    }

    // Update leave record
    await prisma.leave.update({
      where: { id },
      data: { ManagerNote: notes, status, updatedAt, Manager },
    });


    // Trigger email notifications
    const baseUrl= process.env.NEXTAUTH_URL
    await fetch(`${baseUrl}/api/sendMail`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userEmail: email, // The employee's email
        leaveDetails: {
          type,
          startDate,
          endDate: leave.endDate,
          reason: notes,
          id: leave.id,
          ManagerNote:leave.ManagerNote,
        },
        leaveStatus: status!="PENDING"?status:null, // Only send if status is an update.
      }),
    });

    return NextResponse.json({ message: "Success" }, { status: 200 });
  } catch (error: unknown) {
    console.error("Error updating leave:", error);
    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
