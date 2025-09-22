// app/api/customers/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // Adjust the import path as needed

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const customerId = params.id;
    const body = await req.json();

    const {
      customerName,
      customerAddress,
      city,
      state,
      country,
      customerContact,
    } = body;

    // Optional: Validate at least one field is present
    if (
      !customerName &&
      !customerAddress &&
      !city &&
      !state &&
      !country &&
      !customerContact
    ) {
      return NextResponse.json({ error: "No fields provided for update" }, { status: 400 });
    }

    const updatedCustomer = await prisma.customer.update({
      where: { id: customerId },
      data: {
        customerName,
        customerAddress,
        city,
        state,
        country,
        customerContact,
      },
    });

    return NextResponse.json(updatedCustomer);
  } catch (error) {
    console.error("Error updating customer:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
