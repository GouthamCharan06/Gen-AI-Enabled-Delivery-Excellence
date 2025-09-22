import prisma from "@/lib/prisma";
import { Role } from "@prisma/client"; // Assuming Role is defined in Prisma

export const getJobPositionData = async (role: string) => {
    const data = await prisma.employee.findMany({
      select: {
        JobPosition: true,
      },
    });
  
    // Convert to JSON-safe format
    return data.map((item) => ({
      jobPosition: item.JobPosition,
    }));
  };
  
