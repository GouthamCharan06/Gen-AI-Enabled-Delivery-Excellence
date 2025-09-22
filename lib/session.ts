
import  prisma  from "@/lib/prisma"; // Ensure Prisma is imported
import { User } from "@prisma/client"; // ✅ Import User type from Prisma
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const getCurrentUser = async (): Promise<User | null> => {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return null;

  return await prisma.user.findUnique({
    where: { email: session.user.email },
  });
};
