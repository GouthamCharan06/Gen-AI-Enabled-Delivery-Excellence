export const leaveTypes = [
    { label: "WFH/PTO", value: "WFH" },
    { label: "Leave", value: "Leave" },
   
  ] as const

  export const orgDepartments = [
    { label: "IT", id: "1ea40bcd-b285-4405-84be-c5591c62dfd2", desc: "Handles application", users: [] },
    { label: "Management", id: "687d77fe-dfc1-4380-a1c5-3d2e30b1f42f", desc: "Manages product development", users: [] },
    { label: "Human Resources", id: "85c738e2-65ac-4a53-8ad1-2cb6cf43d3b4", desc: "Deals with human matters", users: [] },
    { label: "Support", id: "843e8109-d4b8-4323-9433-2554e1704e7c", desc: "Runs Support", users: [] },
    { label: "Finance", id: "39707d6f-4aba-4f49-8039-68e95b6f5e4e", desc: "Manages Finances", users: [] },
  ] as const

  export const orgTitles = [
    { label: "Developer", id: "b8bcdc18-3c95-4a28-b378-df811619580e", desc: "Handles application", subordinates: [] },
    { label: "Admin (HR)", id: "68100e6a-5651-4e2e-a188-749eed93cda3", desc: "Handles recruitment", subordinates: [] },
    { label: "Manager", id: "68100e6a-5651-4e2e-a188-749eed93cba3", desc: "Manages product development", subordinates: [] },

  ] as const

  export const UserRoles = [
    "ADMIN",
    "USER",
    "MANAGER",
 ] as const

  export const leaveStatus = [
     "APPROVED",
     "PENDING",
     "INMODERATION",
     "REJECTED",
  ] as const

  