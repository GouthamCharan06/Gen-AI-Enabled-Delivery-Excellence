import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function GET(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let projects: any[] = [];

    if (currentUser.role === "MANAGER") {
      // Fetch employees reporting to this manager
      const reportingEmployees = await prisma.user.findMany({
        where: { assignedManagerId: currentUser.id },
        select: { id: true, name: true },
      });

      const employeeIds = reportingEmployees.map(emp => emp.id);

      //Fetch projects where the project manager is one of the reporting employees
      projects = await prisma.project.findMany({
        where: { projectManager: { in: employeeIds } },
        select: {
          id: true,
          projectId: true,
          projectTitle: true,
          description: true,
          projectStatus: true,
          businessUnit: true,
          projectCriticality: true,
          peakTeamSize: true,
          customerId: true,
          customerName: true,
          startDate: true,
          endDate: true,
          projectManager: true, // Fetch project manager ID
          assignedUsers: { select: { id: true, name: true } }, // Include assigned employees
        },
      });
      
      
      if (projects.length > 0) {
        const managerIds = projects.map(project => project.projectManager).filter(Boolean);
        const managers = await prisma.user.findMany({
          where: { id: { in: managerIds } },
          select: { id: true, name: true },
        });

        const managerMap = Object.fromEntries(managers.map(mgr => [mgr.id, mgr.name]));

       projects = projects.map(project => ({
  ...project,
  projectManager: {
    name: managerMap[project.projectManager] || "Unknown", // Use the name from the managerMap or fallback to "Unknown".
    image: project.projectManager?.image || "", // If image data is available, use it.
  },
}));

      }
    } else {
      // Fetch projects assigned to the employee
     // For users
projects = await prisma.project.findMany({
  where: { assignedUsers: { some: { id: currentUser.id } } },
  select: {
    id: true,
    projectId: true,
    projectTitle: true,
    description: true,
    projectStatus: true,
    businessUnit: true,
    projectCriticality: true,
    peakTeamSize: true,
    customerId: true,
    customerName: true,
    startDate: true,
    endDate: true,
    projectManager: true, // still just the ID
  },
});

// Extract manager IDs
const managerIds = projects.map(p => p.projectManager).filter(Boolean);

// Fetch manager details
const managers = await prisma.user.findMany({
  where: { id: { in: managerIds } },
  select: { id: true, name: true, image: true },
});
const managerMap = Object.fromEntries(
  managers.map(m => [m.id, { name: m.name, image: m.image || "" }])
);

// Replace projectManager ID with object
projects = projects.map(project => ({
  ...project,
  projectManager: managerMap[project.projectManager] || { name: "Unknown", image: "" },
}));

    }

    return NextResponse.json(projects.length > 0 ? projects : { message: "No active projects found." });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}



export async function POST(req: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || currentUser.role !== "MANAGER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validManagers = await prisma.user.findMany({
      where: { assignedManagerId: currentUser.id },
      select: { id: true },
    });

    if (!validManagers.some((mgr) => mgr.id === body.projectManagerId)) {
      return NextResponse.json({
        error: "Invalid project manager. Must be one of the manager's employees.",
      }, { status: 400 });
    }

    const newProject = await prisma.project.create({
      data: {
        projectId: body.projectId,
        projectTitle: body.projectTitle,
        description: body.description,
        projectStatus: body.projectStatus,
        businessUnit: body.businessUnit,
        businessUnitDescription: body.businessUnitDescription || null,
        projectMainTypeDesc: body.projectMainTypeDesc || null,
        deliveryType: body.deliveryType || null,
        projectSubTypeDesc: body.projectSubTypeDesc || null,
        deliveryOwnership: body.deliveryOwnership || null,
        contractType: body.contractType || null,
        sowSignedDate: body.sowSignedDate ? new Date(body.sowSignedDate) : null,
        startDate: body.startDate ? new Date(body.startDate) : new Date(),
        endDate: new Date(body.endDate),
        projectClosedDate: body.projectClosedDate ? new Date(body.projectClosedDate) : null,
        projectCriticality: body.projectCriticality,
        totActiveFteCnt: body.totActiveFteCnt || 0,
        peakTeamSize: Number(body.peakTeamSize) || 0,
        projectHeadCount: body.projectHeadCount || 0,
        offshoreFteCount: body.offshoreFteCount || 0,
        onsiteFteCount: body.onsiteFteCount || 0,
        customerId: Number(body.customerId) || 0,
        customerName: body.customerName,
        manager: { connect: { id: body.projectManagerId } },
      },
    });

    return NextResponse.json(newProject, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
