"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";

export default function AddCustomerPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    customerId: "",
    customerName: "",
    customerAddress: "",
    city: "",
    state: "",
    country: "",
    customerContact: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Prevent form from refreshing the page

    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to add customer");
      }

      toast.success("Customer added successfully");
      router.push("/dashboard/customers"); // Redirect to customers page after successful add
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Something went wrong");
    }
  };

  const handleCancel = () => {
    router.push("/dashboard/customers"); // Redirect to customers page on cancel
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-100 dark:bg-black">
      <div className="w-full max-w-xl bg-white dark:bg-black rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold text-center mb-6 text-gray-900 dark:text-gray-100">
          Add New Customer
        </h2>

        {/* Form with onSubmit */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Form Fields - Vertical Layout */}
          {[
            { name: "customerId", label: "Customer ID" },
            { name: "customerName", label: "Customer Name" },
            { name: "customerContact", label: "Contact" },
            { name: "customerAddress", label: "Address" },
            { name: "city", label: "City" },
            { name: "state", label: "State" },
            { name: "country", label: "Country" },
          ].map(({ name, label }) => (
            <div key={name} className="flex flex-col mb-2">
              <Label htmlFor={name} className="mb-2">
                {label}
              </Label>
              <Input
                id={name}
                name={name}
                type="text"
                value={(formData as any)[name]}
                onChange={handleChange}
                required
              />
            </div>
          ))}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-4">
            <Button type="button" variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button type="submit" variant="default">
              Add
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
