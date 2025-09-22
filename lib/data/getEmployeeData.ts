// import { getCurrentUser } from "../session";
// import prisma from "@/lib/prisma";

// export async function getAllEmployees() {
//     const loggedInUser = await getCurrentUser();
//     if (!loggedInUser) {
//       return [];
//     }
//     const isAdmin = loggedInUser.role === "ADMIN";
  
//     if (!isAdmin) {
//       return [];
//     }
//     try {
//       const employeesData = await prisma.employee.findMany({
//         orderBy: [{ fullName: "asc" }],
//       });
  
//       return [...employeesData];
//     } catch (error: any) {
//       console.error("Error fetching all Employees:", error);
//       throw new Error("Error fetching all employees");
//     }
//   }

import { getCurrentUser } from "../session";
import prisma from "@/lib/prisma";

export async function getAllEmployees() {
  const loggedInUser = await getCurrentUser();
  if (!loggedInUser) {
    return [];
  }

  const isAdmin = loggedInUser.role === "ADMIN";
  const isManager = loggedInUser.role === "MANAGER";

  try {
    if (isAdmin) {
      // Admins can see all employees
      return await prisma.employee.findMany({
        orderBy: [{ fullName: "asc" }],
      });
    } else if (isManager) {
      // Managers can see only employees who report to them
      return await prisma.employee.findMany({
        where: {
          reportingManagerName: loggedInUser.name || '', // Matches manager's name
        },
        orderBy: [{ fullName: "asc" }],
      });
    }
    
    // Employees should not see other employees' data
    return [];
  } catch (error: any) {
    console.error("Error fetching Employees:", error);
    throw new Error("Error fetching employees");
  }
}
