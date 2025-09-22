import prisma  from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export const getJobTitleData = async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  // Fetch job position counts from Employee table
  const jobPositions = await prisma.employee.groupBy({
    by: ["JobPosition"],
    _count: {
      JobPosition: true,
    },
  });

  // Format data for chart
  return jobPositions.map((position) => ({
    jobPosition: position.JobPosition,
    count: position._count.JobPosition,
  }));
};
