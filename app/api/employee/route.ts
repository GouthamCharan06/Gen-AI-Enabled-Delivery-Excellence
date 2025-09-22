
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // Ensure the correct import path
import toast from "react-hot-toast";

// GET: Fetch employee details by email
export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const email = url.searchParams.get("email");

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const employee = await prisma.employee.findUnique({
      where: { email },
      select: {
        badgeId: true,
        fullName: true,
        email: true,
        department: true,
        JobPosition: true,
        reportingManagerName: true,
      },
    });

    if (!employee) {
      return NextResponse.json(
        { error: "Employee not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(employee, { status: 200 });
  } catch (error) {
    console.error("Error fetching employee data:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

//POST: Add New employee

export async function POST(req: NextRequest) {
  
  try {
    const body = await req.json();
    
    // Log the incoming data to the console
    console.log("Received data:", body);  
    // Extracting fields
    const { badgeId, email, fullName, phone, dob, gender, qualification, skill, experience, address, country, state, city, zipCode, WorkLocation, department, employeeType, WorkType, Shift, Company, jobRole, JobPosition, reportingManagerName } = body;

    // Validate required fields
    if (!badgeId || !email || !fullName || !phone || !dob || !gender || !qualification || !skill || experience === undefined || !address || !country || !state || !city || zipCode === undefined || !WorkLocation || !department || !employeeType || !WorkType || !Shift || !Company || !jobRole || !JobPosition || !reportingManagerName) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    // Check if badgeId or email already exists
    const existingEmployee = await prisma.employee.findFirst({
      where: {
        OR: [{ badgeId: badgeId }, { email: email }]
      }
    });

    if (existingEmployee) {
      if (existingEmployee.badgeId === badgeId) {
        return NextResponse.json({ error: "Badge ID already exists" }, { status: 400 });
      }
      if (existingEmployee.email === email) {
        return NextResponse.json({ error: "Email already exists" }, { status: 400 });
      }
    }

    // Create new employee in the database
    const newEmployee = await prisma.employee.create({
      data: {
        badgeId,
        fullName,
        email,
        phone,
        dob: new Date(dob),
        gender,
        qualification,
        skill,
        experience,
        address,
        country,
        state,
        city,
        zipCode,
        WorkLocation,
        department,
        employeeType,
        WorkType,
        Shift,
        Company,
        jobRole,
        JobPosition,
        reportingManagerName,
      },
    });

    return NextResponse.json(newEmployee, { status: 201 });
  } catch (error) {
    console.error("🔥 Error adding employee:", error);
    return NextResponse.json({ error: "Failed to add employee" }, { status: 500 });
  }
}