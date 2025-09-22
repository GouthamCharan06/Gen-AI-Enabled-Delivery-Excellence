// "use client";

// import * as React from "react";
// import * as SelectPrimitive from "@radix-ui/react-select";
// import { cn } from "@/lib/utils";

// const Select = SelectPrimitive.Root;
// const SelectTrigger = React.forwardRef<
//   React.ElementRef<typeof SelectPrimitive.Trigger>,
//   React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
// >(({ className, ...props }, ref) => (
//   <SelectPrimitive.Trigger
//     ref={ref}
//     className={cn("w-full px-3 py-2 border rounded-md", className)}
//     {...props}
//   />
// ));
// Select.displayName = "Select";

// const SelectValue = SelectPrimitive.Value;
// const SelectContent = SelectPrimitive.Content;
// const SelectItem = SelectPrimitive.Item;

// export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };
"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { cn } from "@/lib/utils";

const Select = SelectPrimitive.Root;

// Correctly assign the displayName to the Select component
Select.displayName = "Select";

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn("w-full px-3 py-2 border rounded-md", className)}
    {...props}
  />
));

// Add the displayName for SelectTrigger (optional but good practice)
SelectTrigger.displayName = "SelectTrigger";

const SelectValue = SelectPrimitive.Value;
const SelectContent = SelectPrimitive.Content;
const SelectItem = SelectPrimitive.Item;

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };
