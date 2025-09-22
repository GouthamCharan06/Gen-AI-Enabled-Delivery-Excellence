"use client";

import DialogWrapper from "@/components/Common/DialogWrapper";
import { FormEvent, useReducer, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { IoPencil } from "react-icons/io5";
import { Button } from "@/components/ui/button";
import { Balances } from "@prisma/client";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import prisma from "@/lib/prisma";

type State = {
  [key: string]: number;
};

type Action = {
  type: string;
  value: number;
};
type Props = {
  balance: Balances;
};

const EditBalances = ({ balance }: Props) => {
  const initialState: State = {
    WFH_Total: balance.WFH_Total as number,
    WFH_Used: balance.WFH_Used as number,
    WFH_Available: balance.WFH_Available as number,
    Leave_Total: balance.Leave_Total as number,
    Leave_Used: balance.Leave_Used as number,
    Leave_Available: balance.Leave_Available as number,
  };

  const reducer = (state: State, action: Action): State => {
    return {
      ...state,
      [action.type]: action.value,
    };
  };

  const [open, setOpen] = useState(false);
  const [state, dispatch] = useReducer(reducer, initialState);
  const router = useRouter();

  const handleInputChange =
    (type: string) => (e: FormEvent<HTMLInputElement>) => {
      dispatch({
        type,
        value: e.currentTarget.valueAsNumber,
      });
    };

  async function submitEditedBal(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    try {
      const id = balance.id;

      // ✅ Fix incorrect mapping for WFH_Total
      const formattedValues = {
        WFH_Total: state["WFH_Total"] ?? state.WFH_Total ?? 0, // ✅ Map WFH/PTO to WFH_Total
        WFH_Used: state.WFH_Used ?? 0,
        WFH_Available: state.WFH_Available ?? 0,
        Leave_Total: state.Leave_Total ?? 0,
        Leave_Used: state.Leave_Used ?? 0,
        Leave_Available: state.Leave_Available ?? 0,
        year: balance.year, // ✅ Ensure year is included
        email: balance.email, // ✅ Ensure email is included
        id, // ✅ Required for DB update
      };

      console.log("Sending Data:", formattedValues); // ✅ Debugging

      const res = await fetch(`/api/balance/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formattedValues),
      });

      if (res.ok) {
        toast.success("Edit Successful", { duration: 4000 });
        setOpen(false);
        router.refresh();
      } else {
        const errorMessage = await res.text();
        toast.error(`An error occurred: ${errorMessage}`, { duration: 6000 });
      }
    } catch (error) {
      console.error("An error occurred:", error);
      toast.error("An unexpected error occurred");
    }
  }

  return (
    <DialogWrapper
      title="Edit Credits"
      icon={IoPencil}
      isBtn={false}
      open={open}
      setOpen={() => setOpen(!open)}
    >
      <form onSubmit={submitEditedBal}>
        <div className="grid grid-cols-3 gap-2 my-3">
          {Object.keys(initialState).map((key) => (
            <div className="flex flex-col" key={key}>
              <Label className="text-xs">{key}</Label>
              <Input
                type="number"
                onChange={handleInputChange(key)}
                value={state[key]}
              />
            </div>
          ))}
        </div>

        <Button type="submit">Submit</Button>
      </form>
    </DialogWrapper>
  );
};

export default EditBalances;
