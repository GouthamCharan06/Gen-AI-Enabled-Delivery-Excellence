import Calendar from "@/app/(portal)/portal/Calendar";
import Container from "@/components/Common/Container";
import { MonthDateRangePicker } from "./MonthDateRangePicker";
import { Button } from "@/components/ui/button";
import StatsCards from "./StatsCards";
import prisma from "@/lib/prisma";
import AdminLeaves from "./leaves/page";
import { getAllLeaveDays } from "@/lib/data/getLeaveDays"; // Fetch leave data
import { Leave } from "@prisma/client";
import { LeaveStatus } from "@prisma/client"; // Import the enum
import { getEventsData } from "@/lib/data/getEventData";

const Dashboard = async () => {
  const Events = await getEventsData();
  const allLeaves: Leave[] = await getAllLeaveDays();

  // Count approved WFH (WFH + PTO)
  const wfhCount = allLeaves.filter(
    (leave) =>
      leave.status === LeaveStatus.APPROVED &&
      (leave.type === "Work From Home" || leave.type === "PTO")
  ).length;

  const leaveCount = allLeaves.filter(
    (leave) => leave.status === LeaveStatus.APPROVED && leave.type === "Leave"
  ).length;

  return (
    <Container>
      <div className="flex flex-col md:flex-row py-6 items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
        <div className="flex items-center space-x-2">
          <MonthDateRangePicker />
          <Button>Download</Button>
        </div>
      </div>
      {/* <StatsCards wfhTotal={wfhCount} leaveCount={leaveCount} /> */}

      <Calendar events={Events} />
    </Container>
  );
};

export default Dashboard;
