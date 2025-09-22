// "use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Employee } from "@prisma/client";
import EditEmployee from "./EditEmployee";
import { Button } from "@/components/ui/button";

// Define type for props
interface EmployeeProps {
  employees: Employee[];
}

const EmployeesTable = ({ employees }: EmployeeProps) => {
  return (
    <div className="relative">
      <Table>
        <TableHeader className="whitespace-nowrap">
          <TableRow>
            <TableHead>Avatar</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Job Title</TableHead>
            <TableHead>Reporting Manager</TableHead>
            <TableHead className="">Edit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="whitespace-nowrap">
          {employees.map((employee) => (
            <TableRow key={employee.badgeId}>
              <TableCell className="font-medium">
                <Avatar>
                  <AvatarImage
                    // src={employee.image as string}
                    alt={employee.fullName as string}
                  />
                  <AvatarFallback>
                    {employee.fullName?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </TableCell>
              <TableCell className="font-medium">{employee.fullName}</TableCell>
              <TableCell>{employee.email}</TableCell>
              <TableCell>{employee.phone}</TableCell>
              <TableCell>
                <Badge variant="outline">{employee.department}</Badge>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{employee.JobPosition}</Badge>
              </TableCell>
              <TableCell>{employee.reportingManagerName}</TableCell>
              <TableCell className="text-right">
                <EditEmployee employee={employee} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default EmployeesTable;
