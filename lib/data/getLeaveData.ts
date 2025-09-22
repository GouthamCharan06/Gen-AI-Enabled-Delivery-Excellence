import prisma  from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export const getLeaveData = async () => {
  const user = await getCurrentUser();
  if (!user || !user.email) return null; // Ensure user and email are valid

  // If the user is an ADMIN, fetch all users' leave data
  if (user.role === "ADMIN") {
    return await prisma.leave.findMany({
      select: {
        userName: true,
        type: true,
        startDate: true,
        endDate: true,
        days: true,
        status: true,
      },
    });
  }

  // If the user is a MANAGER, fetch their employees' leave data
 
  if (user.role === "MANAGER" && user.id) {
    return await prisma.leave.findMany({
      where: {
        userName: {
          in: (
            await prisma.user.findMany({
              where: { assignedManagerId: user.id }, // Get employees under the manager
              select: { name: true }, // Fetch only the names of employees under the manager
            })
          )
            .map(user => user.name) // Get an array of employee names
            .filter(name => name !== null) as string[], // Remove any null values and cast to string[]
        },
      },
      select: {
        userName: true,
        type: true,
        startDate: true,
        endDate: true,
        days: true,
        status: true,
      },
    });
  }
  
  

  // If the user is an EMPLOYEE, fetch only their own leave data
  return await prisma.leave.findMany({
    where: { userEmail: user.email }, // Ensure userEmail is a valid string
    select: {
      userName: true,
      type: true,
      startDate: true,
      endDate: true,
      days: true,
      status: true,
    },
  });
};
