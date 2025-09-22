// app/api/customers/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // Adjust the path if needed
import { getCurrentUser } from "@/lib/session"; // Optional: for auth validation

// GET: Fetch all customers
export async function GET(req: NextRequest) {
  try {
    const customers = await prisma.customer.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(customers);
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// POST: Create a new customer
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerId,
      customerName,
      customerAddress,
      city,
      state,
      country,
      customerContact,
    } = body;

    // Basic validation (optional, can expand based on requirements)
    if (
      !customerId ||
      !customerName ||
      !customerAddress ||
      !city ||
      !state ||
      !country ||
      !customerContact
    ) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newCustomer = await prisma.customer.create({
      data: {
        customerId,
        customerName,
        customerAddress,
        city,
        state,
        country,
        customerContact,
      },
    });

    return NextResponse.json(newCustomer, { status: 201 });
  } catch (error) {
    console.error("Error creating customer:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
