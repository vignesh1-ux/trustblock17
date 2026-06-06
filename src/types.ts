import type { LucideIcon } from "lucide-react";

export type Role =
  | "President"
  | "Vice President"
  | "Secretary"
  | "Treasurer"
  | "Floor Incharge"
  | "Owner"
  | "Tenant"
  | "Security"
  | "Worker"
  | "Auditor";

export type AppRoute =
  | "/"
  | "/money"
  | "/where-did-money-go"
  | "/floor"
  | "/house"
  | "/complaints"
  | "/safety"
  | "/notices"
  | "/committee"
  | "/festival"
  | "/reports"
  | "/visitors"
  | "/activity"
  | "/collections"
  | "/approvals"
  | "/settings"
  | "/login"
  | "/more";

export type Stat = {
  label: string;
  value: string;
  tone?: "green" | "blue" | "red" | "amber" | "dark";
  helper?: string;
  icon?: LucideIcon;
};

export type Expense = {
  title: string;
  amount: number;
  paidTo: string;
  date: string;
  approvedBy: string;
  fundUsed: string;
  status: string;
  category: string;
};

export type ComplaintStatus = "New" | "Assigned" | "Work Started" | "Resolved";

export type Complaint = {
  title: string;
  status: ComplaintStatus;
  assignedTo?: string;
  priority: "Normal" | "High" | "Emergency";
};
