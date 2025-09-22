"use client";

import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Customer } from "@prisma/client";
import { getCurrentUser } from "@/lib/session";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    async function fetchData() {
      try {
        const user = await getCurrentUser();
        if (user?.role) {
          setUserRole(user.role);
          if (user.role !== "MANAGER") {
            router.push("/not-authorized");
            return;
          }
        }

        const res = await fetch("/api/customers", {
          method: "GET",
          cache: "no-store",
        });
        if (!res.ok) throw new Error("Failed to fetch customers");

        const data: Customer[] = await res.json();
        console.log("Customers data: ", data);
        setCustomers(data);
      } catch (error) {
        console.error("Error:", error);
        toast.error("Failed to load customers");
      }
    }

    fetchData();
  }, [router]);

  const handleAddCustomer = () => {
    router.push("/dashboard/customers/add"); // navigate to customer creation page
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100 mb-4">
        Customers
      </h1>

      {/* Add Customer Button */}
      <div className="flex justify-end mb-4">
        <Button onClick={handleAddCustomer}>Add Customer</Button>
      </div>

      {/* Customers Table */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-lg shadow overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Customer ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Address</TableHead>
              <TableHead className="text-right">Edit</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {customers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-gray-500">
                  No customers available
                </TableCell>
              </TableRow>
            ) : (
              customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>{customer.customerId}</TableCell>
                  <TableCell>{customer.customerName}</TableCell>
                  <TableCell>{customer.customerContact}</TableCell>
                  <TableCell>{customer.customerAddress}</TableCell>
                  <TableCell className="text-right">
                    {/* You can uncomment and pass props to EditCustomer */}
                    {/* <EditCustomer customer={customer} /> */}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
