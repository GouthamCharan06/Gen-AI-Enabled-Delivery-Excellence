
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// ✅ PATCH (Update Employee)
export async function PATCH(req: NextRequest, { params }: { params: { badgeId: string } }) {
    try {
      const badgeId = parseInt(params.badgeId, 10);
      if (isNaN(badgeId)) {
        return NextResponse.json({ error: "Invalid badge ID" }, { status: 400 });
      }
  
      const body = await req.json();
      console.log("🔍 DEBUG: Received Data:", body);
  
      // Convert incoming field names to match the schema and handle NIL values
      const parseValue = (value: any, defaultValue: any) => (value === "NIL" || value === "nil" ? defaultValue : value);
  
      const data = {
        fullName: parseValue(body.fullName, ""),
        email: parseValue(body.email, ""),
        phone: parseValue(body.phone, ""),
        dob: body.dob && body.dob !== "NIL" ? new Date(body.dob) : undefined,
        gender: parseValue(body.gender, ""),
        qualification: parseValue(body.qualification, ""),
        skill: parseValue(body.skill, ""),
        experience: body.experience && body.experience !== "nil" ? parseFloat(body.experience) : undefined,
        address: parseValue(body.address, ""),
        country: parseValue(body.country, ""),
        state: parseValue(body.state, ""),
        city: parseValue(body.city, ""),
        zipCode: body.zipCode && body.zipCode !== "NIL" ? parseInt(body.zipCode, 10) : undefined,
        WorkLocation: parseValue(body.workLocation, ""), // ✅ Correct field name
        department: parseValue(body.department, ""),
        employeeType: parseValue(body.employeeType, ""),
        WorkType: parseValue(body.workType, ""), // ✅ Correct field name
        Shift: parseValue(body.shift, ""), // ✅ Correct field name
        Company: parseValue(body.company, ""), // ✅ Correct field name
        jobRole: parseValue(body.jobRole, ""),
        JobPosition: parseValue(body.jobPosition, ""), // ✅ Correct field name
        reportingManagerName: parseValue(body.reportingManagerName, ""),
      };
  
      console.log("✅ Cleaned Data to Update:", data);
  
      // Update the employee record
      const updatedEmployee = await prisma.employee.update({
        where: { badgeId },
        data,
      });
  
      return NextResponse.json(updatedEmployee, { status: 200 });
    } catch (error) {
      console.error("🔥 Error updating employee:", error);
      return NextResponse.json({ error: "Failed to update employee" }, { status: 500 });
    }
  }

// ✅ GET (Fetch Employee by Badge ID)
export async function GET(req: NextRequest, { params }: { params: { badgeId: string } }) {
  try {
    const badgeId = parseInt(params.badgeId, 10); // Convert to INT
    if (isNaN(badgeId)) {
      return NextResponse.json({ error: "Invalid badge ID" }, { status: 400 });
    }

    const employee = await prisma.employee.findUnique({
      where: { badgeId },
    });

    if (!employee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    return NextResponse.json(employee, { status: 200 });
  } catch (error) {
    console.error("🔥 Error fetching employee:", error);
    return NextResponse.json({ error: "Failed to retrieve employee" }, { status: 500 });
  }
}

// ✅ DELETE (Remove Employee by Badge ID)
export async function DELETE(req: NextRequest, { params }: { params: { badgeId: string } }) {
  try {
    const badgeId = parseInt(params.badgeId, 10);
    if (isNaN(badgeId)) {
      return NextResponse.json({ error: "Invalid badge ID" }, { status: 400 });
    }

    await prisma.employee.delete({
      where: { badgeId },
    });

    return NextResponse.json({ message: "Employee deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("🔥 Error deleting employee:", error);
    return NextResponse.json({ error: "Failed to delete employee" }, { status: 500 });
  }
}
