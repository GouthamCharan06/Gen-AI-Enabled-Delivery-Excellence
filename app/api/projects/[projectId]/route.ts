import { NextRequest, NextResponse } from "next/server";
import  prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: NextRequest, { params }: { params: { projectId: string } }) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const project = await prisma.project.findUnique({
      where: { id: params.projectId },
      include: {
        assignedUsers: true, // Include assigned users for additional details
      },
    });

    console.log("Fetching project with ID:", params.projectId);

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Ensure managers and assigned users can access the project
    const isAssignedUser = project.assignedUsers.some(user => user.id === currentUser.id);
    if (currentUser.role !== "MANAGER" && !isAssignedUser) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


export async function PATCH(req: NextRequest, { params }: { params: { projectId: string } }) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectTitle, endDate, assignedUsers } = await req.json();

    // Ensure project exists before updating
    const existingProject = await prisma.project.findUnique({
      where: { id: params.projectId },
    });

    if (!existingProject) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Ensure assignedUsers is an array before using map
    const updatedAssignedUsers = assignedUsers && Array.isArray(assignedUsers)
      ? assignedUsers.map((id: string) => ({ id }))
      : [];

      const updatedProject = await prisma.project.update({
        where: { id: params.projectId },
        data: {
          projectTitle,
          endDate: endDate ? new Date(endDate) : existingProject.endDate,
          assignedUsers: {
         
            connect: assignedUsers?.map((id: string) => ({ id })), // ✅ This keeps previous assignments
          },
        },
        include: { assignedUsers: true },
      });
      

    return NextResponse.json(updatedProject);
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}



export async function DELETE(req: NextRequest, { params }: { params: { projectId: string } }) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Ensure project exists before deleting
    const existingProject = await prisma.project.findUnique({
      where: { id: params.projectId },
    });

    if (!existingProject) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    await prisma.project.delete({
      where: { id: params.projectId },
    });

    return NextResponse.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
