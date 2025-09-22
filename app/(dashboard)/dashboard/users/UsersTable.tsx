// "use client";

// import { useState } from "react";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@/components/ui/table";
// import { Badge } from "@/components/ui/badge";
// import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
// import { User } from "@prisma/client";
// import AddCredits from "./AddCredits";
// import EditUser from "./EditUser";
// import {
//   Dialog,
//   DialogTrigger,
//   DialogContent,
//   DialogTitle,
//   DialogDescription,
// } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";
// import { Label } from "@/components/ui/label";

// type UserProps = {
//   users: User[];
// };

// const UsersTable = ({ users }: UserProps) => {
//   const [selectedUser, setSelectedUser] = useState<string | null>(null);
//   const [selectedManager, setSelectedManager] = useState<string | null>(null);
//   const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

//   const handleAssignManager = (userId: string) => {
//     setSelectedUser(userId);
//     setIsModalOpen(true);
//   };

//   const handleSelectManager = (event: React.ChangeEvent<HTMLSelectElement>) => {
//     setSelectedManager(event.target.value);
//   };

//   const handleSubmit = () => {
//     if (selectedUser && selectedManager) {
//       console.log(
//         `Assigned Manager ${selectedManager} to user ${selectedUser}`
//       );
//       setIsModalOpen(false);
//     }
//   };

//   const Managers = users.filter((user) => user.role === "MANAGER");

//   return (
//     <div className="relative overflow-x-auto">
//       <Table className="min-w-full border-collapse">
//         <TableHeader>
//           <TableRow className=" text-gray-700">
//             <TableHead>Avatar</TableHead>
//             <TableHead>Name</TableHead>
//             <TableHead>Email</TableHead>
//             <TableHead>Phone</TableHead>
//             <TableHead>Job Title</TableHead>
//             <TableHead>Edit</TableHead>
//             <TableHead>Add Leave Credits</TableHead>
//           </TableRow>
//         </TableHeader>
//         <TableBody>
//           {users.map((user) => (
//             <TableRow key={user.id} className="border-b">
//               <TableCell>
//                 <Avatar>
//                   <AvatarImage
//                     src={user.image as string}
//                     alt={user.name as string}
//                   />
//                   <AvatarFallback>
//                     {user.name?.charAt(0).toUpperCase()}
//                   </AvatarFallback>
//                 </Avatar>
//               </TableCell>
//               <TableCell className="flex items-center space-x-4">
//                 {user.name}
//                 {user.role === "USER" && (
//                   <button
//                     onClick={() => handleAssignManager(user.id)}
//                     className="bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center hover:bg-blue-600 ml-2"
//                     title="Assign Manager"
//                   >
//                     +
//                   </button>
//                 )}
//               </TableCell>
//               <TableCell>{user.email}</TableCell>
//               <TableCell>{user.phone}</TableCell>
//               <TableCell>
//                 <Badge variant="secondary">{user.title}</Badge>
//               </TableCell>
//               <TableCell>
//                 <EditUser user={user} />
//               </TableCell>
//               <TableCell>
//                 <AddCredits
//                   email={user.email as string}
//                   name={user.name as string}
//                 />
//               </TableCell>
//             </TableRow>
//           ))}
//         </TableBody>
//       </Table>

//       <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
//         <DialogContent>
//           <DialogTitle>Assign Manager</DialogTitle>
//           <DialogDescription>
//             Select a Manager to assign to this user.
//           </DialogDescription>
//           <div className="space-y-4">
//             <div>
//               <Label htmlFor="Manager">Select Manager</Label>
//               <select
//                 id="Manager"
//                 value={selectedManager ?? ""}
//                 onChange={handleSelectManager}
//                 className="w-full p-2 border border-gray-300 rounded"
//               >
//                 <option value="" disabled>
//                   Choose a Manager
//                 </option>
//                 {Managers.map((Manager) => (
//                   <option key={Manager.id} value={Manager.id}>
//                     {Manager.name}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           </div>
//           <div className="flex justify-end space-x-2 mt-4">
//             <Button onClick={handleSubmit}>Submit</Button>
//             <Button onClick={() => setIsModalOpen(false)} variant="outline">
//               Cancel
//             </Button>
//           </div>
//         </DialogContent>
//       </Dialog>
//     </div>
//   );
// };

// export default UsersTable;

"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import prisma from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@prisma/client";
import AddCredits from "./AddCredits";
import EditUser from "./EditUser";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const updateUserRole = async (userId: string, newRole: string) => {
  try {
    const response = await fetch("/api/update-role", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, newRole }),
    });
    if (!response.ok) {
      throw new Error("Failed to update role");
    }
    toast.success("User role updated successfully");
  } catch (error) {
    console.error("Error updating user role:", error);
    toast.error("Failed to update user role");
  }
};

const assignManager = async (userId: string, managerId: string) => {
  try {
    const response = await fetch("/api/assign-manager", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId, managerId }),
    });
    if (!response.ok) {
      throw new Error("Failed to assign manager");
    }
    toast.success("Manager assigned successfully");
  } catch (error) {
    console.error("Error assigning manager:", error);
    toast.error("Failed to assign manager");
  }
};

type UserProps = {
  users: User[];
};

const UsersTable = ({ users }: UserProps) => {
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [selectedManager, setSelectedManager] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [userRoles, setUserRoles] = useState<{ [key: string]: string }>(
    Object.fromEntries(users.map((user) => [user.id, user.role]))
  );

  const handleAssignManager = (userId: string) => {
    setSelectedUser(userId);
    setIsModalOpen(true);
  };

  const handleSelectManager = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedManager(event.target.value);
  };

  const handleSubmit = async () => {
    if (selectedUser && selectedManager) {
      await assignManager(selectedUser, selectedManager);
      setIsModalOpen(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    setUserRoles((prevRoles) => ({ ...prevRoles, [userId]: newRole }));
    await updateUserRole(userId, newRole);
  };

  const Managers = users.filter((user) => user.role === "MANAGER");

  return (
    <div className="relative">
      <Table>
        <TableHeader className="whitespace-nowrap">
          <TableRow>
            <TableHead>Avatar</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Phone</TableHead>
            <TableHead>Job Title</TableHead>
            <TableHead>Role</TableHead>
            <TableHead className="">Edit</TableHead>
            <TableHead className="">Add Leave Credits</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="whitespace-nowrap">
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell className="font-medium">
                <Avatar>
                  <AvatarImage
                    src={user.image as string}
                    alt={user.name as string}
                  />
                  <AvatarFallback>
                    {user.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </TableCell>
              <TableCell className="font-medium flex items-center space-x-4">
                {user.name}
                {user.role === "USER" && (
                  <button
                    onClick={() => handleAssignManager(user.id)}
                    className="bg-blue-500 text-white w-6 h-6 rounded-full flex items-center justify-center hover:bg-blue-600 ml-2"
                    title="Assign Manager"
                  >
                    +
                  </button>
                )}
              </TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.phone}</TableCell>
              <TableCell>
                <Badge variant="secondary">{user.title}</Badge>
              </TableCell>
              <TableCell>
                <select
                  value={userRoles[user.id]}
                  onChange={(e) => handleRoleChange(user.id, e.target.value)}
                  className="border rounded p-1 text-sm"
                >
                  <option value="USER">User</option>
                  <option value="MANAGER">Manager</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </TableCell>
              <TableCell className="text-right">
                <EditUser user={user} />
              </TableCell>
              <TableCell className="text-right">
                <AddCredits
                  email={user.email as string}
                  name={user.name as string}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogTitle>Assign Manager</DialogTitle>
          <DialogDescription>
            Select a Manager to assign to this user.
          </DialogDescription>

          <div className="space-y-4">
            <div>
              <Label htmlFor="Manager">Select Manager</Label>
              <select
                id="Manager"
                value={selectedManager ?? ""}
                onChange={handleSelectManager}
                className="w-full p-2 border border-gray-300 rounded"
              >
                <option value="" disabled>
                  Choose a Manager
                </option>
                {Managers.map((Manager) => (
                  <option key={Manager.id} value={Manager.id}>
                    {Manager.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-2 mt-4">
            <Button onClick={handleSubmit}>Submit</Button>
            <Button onClick={() => setIsModalOpen(false)} variant="outline">
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UsersTable;
