"use client";
import React, { useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { LeaveStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface LeaveTrackingChartProps {
  data: {
    type: string;
    startDate: Date;
    endDate: Date;
    days: number;
    userName: string;
    status: LeaveStatus;
    reason?: string;
  }[];
  role: "ADMIN" | "MANAGER" | "USER";
  currentUser: string;
}

const LeaveTrackingChart: React.FC<LeaveTrackingChartProps> = ({
  data,
  role,
}) => {
  const [selectedYear, setSelectedYear] = useState("2024");
  const [selectedUser, setSelectedUser] = useState("All");
  const [modalData, setModalData] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!data || data.length === 0) {
    return (
      <p className="text-center text-gray-500">No leave data available.</p>
    );
  }

  const filteredData = data.filter(({ startDate, userName }) => {
    const year = new Date(startDate).getFullYear().toString();
    return (
      year === selectedYear &&
      (selectedUser === "All" || userName === selectedUser)
    );
  });

  const leaveByMonth = Array(12).fill(0);
  filteredData.forEach(({ startDate, days }) => {
    const monthIndex = new Date(startDate).getMonth();
    leaveByMonth[monthIndex] += days;
  });

  const chartData = leaveByMonth.map((days, index) => ({
    month: new Date(2024, index, 1).toLocaleString("default", {
      month: "short",
    }),
    days,
  }));

  const handleBarClick = (data: any) => {
    const monthIndex = new Date(
      2024,
      chartData.findIndex((m) => m.month === data.month),
      1
    ).getMonth();
    const details = filteredData.filter(
      ({ startDate }) => new Date(startDate).getMonth() === monthIndex
    );
    setModalData(details);
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 bg-white dark:bg-black rounded-lg shadow-lg relative">
      <div className="flex justify-between mb-4">
        <h2 className="text-xl font-bold">Leave Tracking</h2>
        <div className="flex gap-2">
          <select
            className="border p-2 rounded"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            {["2023", "2024", "2025"].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {role !== "USER" && (
            <select
              className="border p-2 rounded"
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
            >
              <option value="All">All Users</option>
              {Array.from(new Set(data.map(({ userName }) => userName))).map(
                (user) => (
                  <option key={user} value={user}>
                    {user}
                  </option>
                )
              )}
            </select>
          )}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart
          data={chartData}
          onClick={(e) =>
            e.activePayload && handleBarClick(e.activePayload[0].payload)
          }
        >
          <XAxis dataKey="month" />
          <YAxis domain={[0, 31]} tickCount={7} allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="days" fill="#0088FE" animationDuration={300} />
        </BarChart>
      </ResponsiveContainer>

      {/* Modal for Leave Details */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Leave Details</DialogTitle>
          </DialogHeader>
          <div className="max-h-60 overflow-y-auto p-2">
            {modalData.length > 0 ? (
              modalData.map(
                (
                  { type, startDate, endDate, days, reason, userName },
                  index
                ) => (
                  <div key={index} className="mb-4 border-b pb-2">
                    <p>
                      <strong>{userName}</strong>
                    </p>
                    <p>
                      <strong>Type:</strong> {type}
                    </p>
                    <p>
                      <strong>Period:</strong>{" "}
                      {startDate.toISOString().split("T")[0]} -{" "}
                      {endDate.toISOString().split("T")[0]}
                    </p>
                    <p>
                      <strong>Days:</strong> {days}
                    </p>
                    <p>
                      <strong>Reason:</strong> {reason || "N/A"}
                    </p>
                  </div>
                )
              )
            ) : (
              <p>No leave details available.</p>
            )}
          </div>
          <Button onClick={() => setIsModalOpen(false)}>Close</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LeaveTrackingChart;
