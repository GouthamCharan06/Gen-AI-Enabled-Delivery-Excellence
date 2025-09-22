import { getCurrentUser } from "@/lib/session";
import { Role } from "@prisma/client";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

type EditUserBody = {
  phone: string;
  department: string;
  id: string;
  title: string;
  role: Role;
}

export async function PATCH(req: Request) {
  const loggedInUser = await getCurrentUser();
  if (loggedInUser?.role !== "ADMIN") {
    throw new Error("You are not permitted to perfom this action");
  }

  try {
    const body: EditUserBody = await req.json();

    const { phone, department, id, role, title } = body;

    await prisma.user.update({
      where: { id },
      data: { phone,  role, title },
    });

    return NextResponse.json({ message: "Success" }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
//------------------------------------
// app/api/user/route.ts

// import prisma from "@/lib/prisma"; // Import your prisma instance

// export async function POST(req: Request) {
//   try {
//     const { userId, moderatorId } = await req.json();

//     // Check if the moderatorId and userId are valid (optional validation step)
//     const user = await prisma.user.findUnique({
//       where: { id: userId },
//     });

//     if (!user) {
//       return new Response("User not found", { status: 404 });
//     }

//     // Update the user with the new moderator
//     const updatedUser = await prisma.user.update({
//       where: { id: userId },
//       data: {
//         moderatorId: moderatorId, // Assign the moderator
//       },
//     });

//     return new Response(JSON.stringify(updatedUser), { status: 200 });
//   } catch (error) {
//     console.error("Error updating user moderator:", error);
//     return new Response("Failed to assign moderator", { status: 500 });
//   }
// }
