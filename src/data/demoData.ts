import {
  Banknote,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileText,
  Flame,
  Home,
  Landmark,
  Lightbulb,
  Megaphone,
  PhoneCall,
  Shield,
  UserRound,
  Users,
  Wrench
} from "lucide-react";
import type { AppRoute, Complaint, Expense, Role } from "../types";
import { formatCurrencyINR } from "../lib/currency";

export const demoMode = import.meta.env.VITE_DEMO_MODE !== "false";

export const roles: Role[] = [
  "President",
  "Vice President",
  "Secretary",
  "Treasurer",
  "Floor Incharge",
  "Owner",
  "Tenant",
  "Security",
  "Worker",
  "Auditor"
];

export const resident = {
  name: "Mohan Babu",
  role: "Owner" as Role,
  house: "203",
  floor: "2nd Floor",
  subtitle: "Owner · House 203 · 2nd Floor"
};

export const totals = {
  balance: 32200,
  collected: 57000,
  spent: 24800,
  pending: 15000
};

export const floorMoney = {
  floor: "2nd Floor",
  incharge: "Suresh Kumar",
  collected: 8000,
  spent: 1500,
  balance: 6500,
  pending: 1000
};

export const expenses: Expense[] = [
  {
    title: "Water Motor Repair",
    amount: 3500,
    paidTo: "Ramesh Electrician",
    date: "12 June",
    approvedBy: "President",
    fundUsed: "Block Fund",
    status: "Approved",
    category: "Repairs"
  },
  {
    title: "Watchman Salary",
    amount: 12000,
    paidTo: "Watchman",
    date: "10 June",
    approvedBy: "President",
    fundUsed: "Block Fund",
    status: "Approved",
    category: "Staff"
  },
  {
    title: "Cleaning Staff Payment",
    amount: 6000,
    paidTo: "Cleaning Staff",
    date: "8 June",
    approvedBy: "Treasurer + President",
    fundUsed: "Maintenance Fund",
    status: "Approved",
    category: "Cleaning"
  },
  {
    title: "Stairs Light Repair",
    amount: 1800,
    paidTo: "Electrician",
    date: "6 June",
    approvedBy: "2nd Floor Incharge",
    fundUsed: "2nd Floor Fund",
    status: "Approved",
    category: "My Floor"
  }
];

export const collections = [
  {
    title: "June Maintenance",
    expected: 24000,
    collected: 21000,
    pending: 3000,
    progress: "21 of 24 houses paid"
  },
  {
    title: "Ganesh Festival Fund",
    expected: 24000,
    collected: 18000,
    pending: 6000,
    progress: "18 of 24 houses paid"
  },
  {
    title: "CCTV Repair Fund",
    expected: 12000,
    collected: 10000,
    pending: 2000,
    progress: "20 of 24 houses paid"
  }
];

export const pendingHouses = [
  "House 103 — ₹1,000 pending",
  "House 204 — ₹1,000 pending",
  "House 401 — ₹1,000 pending"
];

export const complaints: Complaint[] = [
  {
    title: "Water issue on 3rd Floor",
    status: "Assigned",
    assignedTo: "Plumber",
    priority: "High"
  },
  {
    title: "Light not working near stairs",
    status: "Work Started",
    assignedTo: "Electrician",
    priority: "Normal"
  },
  {
    title: "Garbage not cleared",
    status: "New",
    priority: "Normal"
  }
];

export const notices = [
  {
    title: "June Maintenance Reminder",
    body: "Please pay before 10th June.",
    type: "Payment Reminder",
    by: "Treasurer"
  },
  {
    title: "Water Shutdown Notice",
    body: "Water supply will be stopped from 10 AM to 12 PM.",
    type: "Water Notice",
    by: "Secretary"
  },
  {
    title: "Ganesh Festival Meeting",
    body: "Meeting at 7 PM near parking area.",
    type: "Festival Notice",
    by: "President"
  },
  {
    title: "Cleaning Schedule Update",
    body: "Staircase cleaning every Monday and Thursday.",
    type: "General Notice",
    by: "Secretary"
  }
];

export const committee = [
  {
    role: "President",
    name: "Rajesh Kumar",
    responsibility: "Final approvals, emergency decisions, resident leadership"
  },
  {
    role: "Vice President",
    name: "Srinivas Rao",
    responsibility: "Supports president, complaint follow-up, resident coordination"
  },
  {
    role: "Secretary",
    name: "Anil Reddy",
    responsibility: "Meetings, notices, documents, resident communication"
  },
  {
    role: "Treasurer",
    name: "Prasad",
    responsibility: "Money collection, expense entry, receipts, monthly reports"
  }
];

export const floorIncharges = [
  "Ground Floor",
  "1st Floor",
  "2nd Floor",
  "3rd Floor",
  "4th Floor",
  "5th Floor"
].map((floor, index) => ({
  role: `${floor} Incharge`,
  name: ["Ravi", "Kiran", "Suresh Kumar", "Madhavi", "Satish", "Lakshmi"][index],
  responsibility: `${floor} money, complaints, notices and follow-up`
}));

export const emergencyContacts = [
  ["Call Security", "Security Desk", Shield],
  ["Call President", "Rajesh Kumar", UserRound],
  ["Call Ambulance", "108", PhoneCall],
  ["Call Police", "100", Shield],
  ["Call Fire", "101", Flame],
  ["Call Electrician", "Ramesh", Lightbulb],
  ["Call Plumber", "Naveen", Wrench],
  ["Call Lift Technician", "Lift Service", Building2]
] as const;

export const activity = [
  ["Treasurer marked House 203 payment as paid", "Prasad", "Treasurer", "Today 9:10 AM"],
  ["President approved Water Motor Repair expense", "Rajesh Kumar", "President", "Today 8:40 AM"],
  ["2nd Floor Incharge approved Stairs Light Repair", "Suresh Kumar", "Floor Incharge", "Yesterday 6:15 PM"],
  ["Owner raised complaint: Light not working", "Mohan Babu", "Owner", "Yesterday 5:05 PM"],
  ["Worker marked complaint as resolved", "Electrician", "Worker", "Yesterday 4:20 PM"],
  ["Secretary posted Water Shutdown Notice", "Anil Reddy", "Secretary", "11 June 7:30 PM"]
];

export const moreLinks: Array<{ label: string; path: AppRoute; icon: typeof Banknote }> = [
  { label: "Committee", path: "/committee", icon: Users },
  { label: "Festival Fund", path: "/festival", icon: Landmark },
  { label: "Reports", path: "/reports", icon: FileText },
  { label: "Visitor Log", path: "/visitors", icon: ClipboardList },
  { label: "Activity History", path: "/activity", icon: Bell },
  { label: "Collections", path: "/collections", icon: Banknote },
  { label: "Expense Approvals", path: "/approvals", icon: CheckCircle2 },
  { label: "Settings", path: "/settings", icon: Megaphone }
];

export const bottomNav = [
  { label: "Home", path: "/" as AppRoute, icon: Home },
  { label: "Money", path: "/money" as AppRoute, icon: Banknote },
  { label: "My Floor", path: "/floor" as AppRoute, icon: Building2 },
  { label: "Complaints", path: "/complaints" as AppRoute, icon: ClipboardList },
  { label: "Safety", path: "/safety" as AppRoute, icon: Shield },
  { label: "More", path: "/more" as AppRoute, icon: Bell }
];

export const formatMoney = formatCurrencyINR;
