"use client";

import DialogWrapper from "@/components/Common/DialogWrapper";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, FormProvider } from "react-hook-form";
import toast from "react-hot-toast";
import * as z from "zod";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { PiCaretUpDownBold } from "react-icons/pi";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { BsCheckLg } from "react-icons/bs";
import { leaveStatus } from "@/lib/dummy-data";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useRouter } from "next/navigation";

type EditLeaveProps = {
  id: string;
  days: number;
  type: string;
  year: string;
  email: string;
  user: string;
  startDate: Date;
  currentStatus: string; // Add currentStatus prop for initial status
};

const EditLeave = ({
  id,
  days,
  type,
  year,
  email,
  user,
  startDate,
  currentStatus, // Destructure currentStatus prop
}: EditLeaveProps) => {
  const [status, setStatus] = useState(currentStatus); // Track status
  const [open, setOpen] = useState(false); // State to control dialog open/close
  const router = useRouter();

  // Initialize the form hook
  const methods = useForm({
    resolver: zodResolver(
      z.object({
        notes: z.string().max(500),
        status: z.enum(leaveStatus),
      })
    ),
    defaultValues: {
      status: currentStatus, // Set default status from props
      notes: "", // Set default value for notes
    },
  });

  // Submit handler
  const editLeave = async (data: any) => {
    try {
      if (!id) {
        console.error("Error: Leave ID is missing.");
        toast.error("Error: Leave ID is missing.");
        return;
      }

      const updatedData = {
        status: data.status, // Convert to uppercase
        notes: data.notes,
        id,
        days,
        type,
        year,
        email,
        user,
        startDate,
      };

      const res = await fetch(`/api/leave/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedData),
      });

      console.log("Response: ", res);

      const responseData = await res.json().catch(() => null); // Handle invalid JSON responses

      if (res.ok) {
        toast.success("Leave Updated Successfully");
        setOpen(false); // Close the dialog on success
        router.refresh();
      } else {
        console.error("Failed to update leave! Response:", responseData);
        toast.error(
          responseData?.error ||
            "Failed to update leave due Insufficient balances for the year!"
        );
      }
    } catch (error) {
      console.error("An error occurred:", error);
      toast.error("An Unexpected error occurred");
    }
  };

  return (
    <div>
      {/* Status Field: Clickable to open the form */}
      <Button
        variant="outline"
        onClick={() => setOpen(true)} // Open the form when clicked
        className="w-full justify-between"
      >
        {status || "Select Action"}
        <PiCaretUpDownBold className="ml-2 h-4 w-4 shrink-0 opacity-50" />
      </Button>

      {/* Dialog to Edit Leave: Only visible when `open` is true */}
      <DialogWrapper
        btnTitle="Edit"
        title="Edit Leave"
        isBtn={false} // No "Edit" button now
        open={open} // Pass the state variable for open/close
        setOpen={setOpen} // Pass the state setter function directly
      >
        <FormProvider {...methods}>
          {" "}
          {/* Wrap the form with FormProvider */}
          <form
            onSubmit={methods.handleSubmit(editLeave)}
            className="space-y-8"
          >
            {/* Status Field */}
            <FormItem>
              <FormLabel>Leave Status</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-between">
                    {status || "Select Action"}
                    <PiCaretUpDownBold className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>

                <PopoverContent>
                  <Command>
                    <CommandInput placeholder="Search a status..." />
                    <CommandEmpty>No status found.</CommandEmpty>
                    <CommandGroup>
                      {leaveStatus.map((leaveStatus, i) => (
                        <CommandItem
                          key={i}
                          onSelect={() => {
                            setStatus(leaveStatus); // Set the selected status
                            methods.setValue("status", leaveStatus); // Set the form value as well
                          }}
                        >
                          <BsCheckLg
                            className={cn(
                              "mr-2 h-4 w-4",
                              leaveStatus === status
                                ? "opacity-100"
                                : "opacity-0"
                            )}
                          />
                          {leaveStatus}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
            </FormItem>

            {/* Notes Field */}
            <FormField
              control={methods.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Add notes" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <Button type="submit">Submit</Button>
          </form>
        </FormProvider>
      </DialogWrapper>
    </div>
  );
};

export default EditLeave;
