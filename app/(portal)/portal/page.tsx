import React from "react";
import WelcomeBanner from "./WelcomeBanner";
import { getCurrentUser } from "@/lib/session";
import { Balances, User } from "@prisma/client";
import Container from "@/components/Common/Container";
import UserBalances from "./UserBalances";
import { getUserBalances } from "@/lib/data/getBalanceData";
import { getLeaveData } from "@/lib/data/getLeaveData";
import { getJobPositionData } from "@/lib/data/getJobPositionData";
import LeaveTrackingChart from "@/components/charts/LeaveTrackingChart";
import LLMChat from "@/components/LLMChat";

const Portal = async () => {
  const user = await getCurrentUser();
  if (!user) {
    return <p className="text-red-500">User not found</p>;
  }

  const CurrentYearBalances = await getUserBalances();
  const leaveData = await getLeaveData();
  const jobTitleData = await getJobPositionData(user.role ?? "USER");
  const userData: User | null = user
    ? {
        ...user,
        name: user.name ?? "Unknown",
        email: user.email ?? "",
        image: user.image ?? "",
        role: user.role ?? "USER",
      }
    : null;
  console.log("Fetched user:", user); // Debugging statement
  return (
    <>
      <WelcomeBanner user={user as User} />

      <Container>
        <h2 className="text-xl text-center font-extrabold leading-tight lg:text-2xl">
          {CurrentYearBalances
            ? "Current Year Balances"
            : "No Balances Data found..."}
        </h2>
      </Container>

      <UserBalances balances={CurrentYearBalances as Balances} />

      {/* AI Assistant Section */}
      <Container>
        <div className="my-8">
          <h2 className="text-xl font-bold text-center">AI Assistant</h2>
          <div className="my-4">
            <LLMChat />
          </div>
        </div>
      </Container>

      {/* Charts Section */}
      <Container>
        <div className="my-8">
          <h2 className="text-xl font-bold text-center">Analytics</h2>
          <div className="my-4">
            <LeaveTrackingChart
              data={leaveData ?? []}
              role={user.role ?? "USER"}
              currentUser={user.name ?? ""}
            />
          </div>
        </div>
      </Container>
    </>
  );
};

export default Portal;
