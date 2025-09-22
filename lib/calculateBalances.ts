import { Balances } from "@prisma/client";
import prisma from "./prisma";

export default async function calculateAndUpdateBalances(
  email: string,
  year: string,
  type: string,
  days: number
): Promise<void> {
  const balance = await prisma.balances.findFirst({
    where: {
      email,
      year,
    },
  });

  // If no balance is found, throw an error
  if (!balance) {
    throw new Error("Balance not found for the specified user and year");
  }

  // Helper function to safely get numbers
  const safeGetNumber = (value: any, defaultValue: number = 0): number => {
    const numberValue = Number(value);
    return isNaN(numberValue) ? defaultValue : numberValue;
  };

  let balanceUpdate: Partial<Balances> = {};

  // Based on the leave type, update the balance
  switch (type.toUpperCase()) {
    case "WFH":
      // Ensure that the balance fields are treated as numbers
      const wfhUsed = safeGetNumber(balance.WFH_Used);
      const wfhTotal = safeGetNumber(balance.WFH_Total);
      
      balanceUpdate = {
        WFH_Used: wfhUsed + days,
        WFH_Available: wfhTotal - (wfhUsed + days),
      };
      break;

    case "LEAVE":
      // Ensure that the balance fields are treated as numbers
      const leaveUsed = safeGetNumber(balance.Leave_Used);
      const leaveTotal = safeGetNumber(balance.Leave_Total);
      
      balanceUpdate = {
        Leave_Used: leaveUsed + days,
        Leave_Available: leaveTotal - (leaveUsed + days),
      };
      break;

    default:
      throw new Error(`Unsupported leave type: ${type}`);
  }

  // Update the balance in the database
  try {
    await prisma.balances.update({
      where: { id: balance.id },
      data: balanceUpdate,
    });
    console.log("Balance updated successfully");
  } catch (error) {
    console.error("Error updating balance:", error);
    throw new Error("Failed to update balance");
  }
}
