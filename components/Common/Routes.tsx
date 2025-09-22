import {
  HiOutlineUserGroup,
  HiOutlineCog6Tooth,
  HiOutlineSquares2X2,
  HiMiniComputerDesktop,
} from "react-icons/hi2";
import { TbListCheck } from "react-icons/tb";
import { MdOutlineBalance } from "react-icons/md";

export const AdminRoutes = [
  { title: "Portal", url: "/portal", icon: HiMiniComputerDesktop },
  { title: "Dashboard", url: "/dashboard/", icon: HiOutlineSquares2X2 },
  { title: "Balances", url: "/dashboard/balances", icon: MdOutlineBalance },
  { title: "Leaves", url: "/dashboard/leaves", icon: TbListCheck },
  { title: "Users", url: "/dashboard/users", icon: HiOutlineUserGroup },
  { title: "Employees", url: "/dashboard/employees", icon: HiOutlineUserGroup },

  {
    title: "Events",
    url: "/dashboard/settings",
    icon: HiOutlineCog6Tooth,
  },
];

export const UserRoutes = [
  { title: "Portal", url: "/portal", icon: HiMiniComputerDesktop },
  { title: "History", url: "/portal/history", icon: TbListCheck },
  { title: "Projects", url: "/dashboard/projects", icon: TbListCheck },
];

export const ManagerRoutes = [
  { title: "Portal", url: "/portal", icon: HiMiniComputerDesktop },
  { title: "Dashboard", url: "/dashboard/", icon: HiOutlineSquares2X2 },
  { title: "Balances", url: "/dashboard/balances", icon: MdOutlineBalance },
  { title: "Leaves", url: "/dashboard/leaves", icon: TbListCheck },

  { title: "Employees", url: "/dashboard/employees", icon: HiOutlineUserGroup },
  { title: "Projects", url: "/dashboard/projects", icon: TbListCheck },
  { title: "Customers", url: "/dashboard/customers", icon: HiOutlineUserGroup },
];
