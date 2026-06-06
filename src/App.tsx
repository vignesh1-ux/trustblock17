import { useMemo, useState } from "react";
import { BrowserRouter, Route, Routes, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Banknote,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Download,
  FileText,
  Home,
  Landmark,
  Lock,
  Megaphone,
  PhoneCall,
  Printer,
  ReceiptText,
  Shield,
  ShieldCheck,
  Upload,
  UserRound,
  Users,
  Wrench
} from "lucide-react";
import { AppShell } from "./components/AppShell";
import { Button, Card, IconBadge, Modal, PageHeader, ProgressBar, StatusPill } from "./components/ui";
import {
  activity,
  collections,
  committee,
  complaints,
  demoMode,
  emergencyContacts,
  expenses,
  floorIncharges,
  floorMoney,
  formatMoney,
  moreLinks,
  notices,
  pendingHouses,
  resident,
  roles,
  totals
} from "./data/demoData";
import { isSupabaseConfigured } from "./lib/supabase";
import type { Complaint, Role } from "./types";

type ModalState =
  | { title: string; body: React.ReactNode }
  | null;

const canApprove = (role: Role) => ["President", "Treasurer", "Floor Incharge"].includes(role);
const canEditMoney = (role: Role) => ["President", "Treasurer"].includes(role);
const canSeeReports = (role: Role) => ["President", "Vice President", "Secretary", "Treasurer", "Auditor"].includes(role);

function useActions(setModal: (modal: ModalState) => void) {
  return {
    proof: (kind: string, title: string) =>
      setModal({
        title: `${kind} Proof`,
        body: (
          <div className="space-y-3">
            <div className="rounded-lg border border-dashed border-trust-200 bg-trust-50 p-5 text-center">
              <ReceiptText className="mx-auto h-10 w-10 text-trust-700" />
              <p className="mt-2 text-sm font-extrabold text-ink">{title}</p>
              <p className="mt-1 text-sm text-slate-600">Production upload ready. Demo shows proof placeholder.</p>
            </div>
            <Button onClick={() => setModal(null)} className="w-full">
              Close Proof
            </Button>
          </div>
        )
      }),
    call: (label: string, person: string) =>
      setModal({
        title: label,
        body: (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-slate-700">
              Call request prepared for <strong>{person}</strong>. Add real phone numbers only after committee approval.
            </p>
            <Button onClick={() => setModal(null)} className="w-full">
              Done
            </Button>
          </div>
        )
      }),
    coming: (title: string) =>
      setModal({
        title,
        body: (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-slate-700">
              Coming Soon. This action is marked clearly for resident demo.
            </p>
            <Button onClick={() => setModal(null)} className="w-full">
              OK
            </Button>
          </div>
        )
      }),
    saved: (title: string, message: string) =>
      setModal({
        title,
        body: (
          <div className="space-y-3">
            <p className="text-sm leading-relaxed text-slate-700">{message}</p>
            <Button onClick={() => setModal(null)} className="w-full">
              Done
            </Button>
          </div>
        )
      })
  };
}

function MoneyFlow() {
  return (
    <Card className="bg-white">
      <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 text-center">
        <div>
          <p className="text-xs font-extrabold text-slate-500">Collected</p>
          <p className="text-lg font-black text-trust-700">{formatMoney(totals.collected)}</p>
        </div>
        <ChevronRight className="h-5 w-5 text-slate-400" />
        <div>
          <p className="text-xs font-extrabold text-slate-500">Spent</p>
          <p className="text-lg font-black text-warn">{formatMoney(totals.spent)}</p>
        </div>
        <ChevronRight className="h-5 w-5 text-slate-400" />
        <div>
          <p className="text-xs font-extrabold text-slate-500">Balance</p>
          <p className="text-lg font-black text-blue">{formatMoney(totals.balance)}</p>
        </div>
      </div>
    </Card>
  );
}

function StatGrid() {
  const cards = [
    { label: "Current Balance", value: formatMoney(totals.balance), icon: Banknote, tone: "green" as const },
    { label: "Collected", value: formatMoney(totals.collected), icon: CheckCircle2, tone: "blue" as const },
    { label: "Spent", value: formatMoney(totals.spent), icon: ReceiptText, tone: "red" as const },
    { label: "Pending", value: formatMoney(totals.pending), icon: AlertTriangle, tone: "amber" as const }
  ];
  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((item) => (
        <Card key={item.label} className="bg-white">
          <div className="flex items-start gap-3">
            <IconBadge icon={item.icon} tone={item.tone} />
            <div>
              <p className="text-xs font-extrabold text-slate-500">{item.label}</p>
              <p className="mt-1 text-xl font-black text-ink">{item.value}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function ExpenseCard({ expense, onProof }: { expense: (typeof expenses)[number]; onProof: (kind: string, title: string) => void }) {
  return (
    <Card className="bg-white">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-ink">{expense.title}</h3>
          <p className="mt-1 text-2xl font-black text-ink">{formatMoney(expense.amount)}</p>
        </div>
        <StatusPill>{expense.status}</StatusPill>
      </div>
      <div className="mt-3 grid gap-2 text-sm text-slate-700">
        <p>Paid to: <strong>{expense.paidTo}</strong></p>
        <p>Date: <strong>{expense.date}</strong></p>
        <p>Approved by: <strong>{expense.approvedBy}</strong></p>
        <p>Fund used: <strong>{expense.fundUsed}</strong></p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={() => onProof("Bill", expense.title)}>
          <ReceiptText className="h-4 w-4" />
          View Bill Proof
        </Button>
        <Button variant="secondary" onClick={() => onProof("Photo", expense.title)}>
          <Camera className="h-4 w-4" />
          View Photo Proof
        </Button>
      </div>
    </Card>
  );
}

function HomePage({
  role,
  setModal
}: {
  role: Role;
  setModal: (modal: ModalState) => void;
}) {
  const navigate = useNavigate();
  const actions = useActions(setModal);
  const roleLine = role === "Owner" ? resident.subtitle : `${role} · Block 17`;
  const quickCards = [
    ["My Due", "₹0", "Paid", CheckCircle2, "green" as const],
    ["My Floor Money", floorMoney.floor, `${formatMoney(floorMoney.balance)} balance`, Building2, "blue" as const],
    ["This Month Collected", formatMoney(totals.collected), "All funds", Banknote, "green" as const],
    ["This Month Spent", formatMoney(totals.spent), "Proof ready", ReceiptText, "red" as const],
    ["Complaints Open", "6 Open", "Track status", ClipboardList, "amber" as const],
    ["Emergency", "Call Help", "Safety first", Shield, "red" as const]
  ];

  return (
    <div className="space-y-4">
      <section className="rounded-xl bg-gradient-to-br from-trust-700 via-trust-600 to-[#1676b8] p-4 text-white shadow-soft">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-2xl font-black leading-tight">TrustBlock 17</p>
            <p className="mt-1 text-sm font-bold text-white/90">Every Rupee Clear. Every Resident Safe.</p>
            <p className="mt-3 rounded-lg bg-white/14 px-3 py-2 text-sm font-bold">{resident.name}</p>
            <p className="mt-1 text-sm text-white/85">{roleLine}</p>
          </div>
          {!isSupabaseConfigured ? (
            <span className="rounded-lg bg-white px-2 py-1 text-xs font-extrabold text-trust-700">Demo data shown</span>
          ) : null}
        </div>

        <div className="mt-5 rounded-lg bg-white p-4 text-ink">
          <p className="text-sm font-extrabold text-slate-500">Block Balance</p>
          <p className="mt-1 text-4xl font-black tracking-normal text-ink">{formatMoney(totals.balance)}</p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
            <div><p className="font-black text-trust-700">{formatMoney(totals.collected)}</p><p className="text-slate-500">Collected</p></div>
            <div><p className="font-black text-warn">{formatMoney(totals.spent)}</p><p className="text-slate-500">Spent</p></div>
            <div><p className="font-black text-blue">{formatMoney(totals.pending)}</p><p className="text-slate-500">Pending</p></div>
          </div>
          <div className="mt-4 space-y-2">
            <ProgressBar value={100} tone="green" />
            <ProgressBar value={(totals.spent / totals.collected) * 100} tone="red" />
            <ProgressBar value={(totals.balance / totals.collected) * 100} tone="blue" />
          </div>
          <button
            type="button"
            onClick={() => navigate("/where-did-money-go")}
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-base font-black text-white"
          >
            Where Did Money Go?
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3">
        {quickCards.map(([label, value, helper, Icon, tone]) => (
          <Card key={label as string} className="bg-white">
            <IconBadge icon={Icon as typeof Banknote} tone={tone as "green" | "blue" | "red" | "amber"} />
            <p className="mt-3 text-xs font-extrabold text-slate-500">{label as string}</p>
            <p className="mt-1 text-xl font-black text-ink">{value as string}</p>
            <p className="mt-1 text-xs font-bold text-slate-500">{helper as string}</p>
          </Card>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Card className="bg-white">
          <p className="text-xs font-extrabold text-slate-500">Recent Expense</p>
          <p className="mt-1 font-extrabold">{expenses[0].title}</p>
          <p className="text-xl font-black">{formatMoney(expenses[0].amount)}</p>
          <Button variant="secondary" onClick={() => actions.proof("Bill", expenses[0].title)} className="mt-3 w-full">
            View Bill Proof
          </Button>
        </Card>
        <Card className="bg-white">
          <p className="text-xs font-extrabold text-slate-500">Latest Notice</p>
          <p className="mt-1 font-extrabold">{notices[0].title}</p>
          <p className="text-sm text-slate-600">{notices[0].body}</p>
          <Button variant="secondary" onClick={() => navigate("/notices")} className="mt-3 w-full">
            Open Notices
          </Button>
        </Card>
        <Card className="bg-white">
          <p className="text-xs font-extrabold text-slate-500">My Complaint Status</p>
          <p className="mt-1 font-extrabold">{complaints[1].title}</p>
          <StatusPill tone="blue">{complaints[1].status}</StatusPill>
          <Button variant="secondary" onClick={() => navigate("/complaints")} className="mt-3 w-full">
            Track Complaint
          </Button>
        </Card>
        <Card className="bg-white">
          <p className="text-xs font-extrabold text-slate-500">Emergency Quick Contact</p>
          <p className="mt-1 font-extrabold">Security Desk</p>
          <p className="text-sm text-slate-600">Call request ready</p>
          <Button variant="danger" onClick={() => actions.call("Call Security", "Security Desk")} className="mt-3 w-full">
            <PhoneCall className="h-4 w-4" />
            Call Help
          </Button>
        </Card>
      </div>
    </div>
  );
}

function WhereMoneyPage({ setModal }: { setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  const [filter, setFilter] = useState("This Month");
  const filters = ["This Month", "Repairs", "Festival", "My Floor", "All Expenses"];
  const visible = filter === "All Expenses" || filter === "This Month" ? expenses : expenses.filter((item) => item.category === filter || (filter === "Repairs" && item.category === "Repairs"));

  return (
    <div className="space-y-4">
      <PageHeader title="Where Did Money Go?" subtitle="Every rupee collected and spent is shown with proof." />
      <MoneyFlow />
      <StatGrid />
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFilter(item)}
            className={`shrink-0 rounded-full border px-3 py-2 text-sm font-extrabold ${
              item === filter ? "border-trust-600 bg-trust-600 text-white" : "border-line bg-white text-slate-700"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div className="space-y-3">
        {visible.map((expense) => (
          <ExpenseCard key={expense.title} expense={expense} onProof={actions.proof} />
        ))}
      </div>
    </div>
  );
}

function MoneyPage({ role, setModal }: { role: Role; setModal: (modal: ModalState) => void }) {
  const navigate = useNavigate();
  const actions = useActions(setModal);

  return (
    <div className="space-y-4">
      <PageHeader title="Money Transparency" subtitle="Every rupee collected and spent is visible with proof." />
      <Button onClick={() => navigate("/where-did-money-go")} className="w-full">
        <ReceiptText className="h-5 w-5" />
        Where Did Money Go?
      </Button>
      <StatGrid />
      <section className="space-y-3">
        <h2 className="text-lg font-black">Collection Summary</h2>
        {collections.map((item) => (
          <Card key={item.title} className="bg-white">
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-extrabold">{item.title}</h3>
              <StatusPill tone={item.pending > 3000 ? "amber" : "green"}>{item.progress}</StatusPill>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
              <div><p className="font-black">{formatMoney(item.expected)}</p><p className="text-slate-500">Expected</p></div>
              <div><p className="font-black text-trust-700">{formatMoney(item.collected)}</p><p className="text-slate-500">Collected</p></div>
              <div><p className="font-black text-warn">{formatMoney(item.pending)}</p><p className="text-slate-500">Pending</p></div>
            </div>
            <div className="mt-3"><ProgressBar value={(item.collected / item.expected) * 100} /></div>
          </Card>
        ))}
      </section>
      <Card className="bg-white">
        <h2 className="font-black">Pending Houses</h2>
        <div className="mt-3 space-y-2">
          {pendingHouses.map((item) => (
            <p key={item} className="rounded-lg bg-red-50 px-3 py-2 text-sm font-bold text-warn">{item}</p>
          ))}
        </div>
      </Card>
      <section className="space-y-3">
        <h2 className="text-lg font-black">Recent Money Spent</h2>
        {expenses.slice(0, 2).map((expense) => (
          <ExpenseCard key={expense.title} expense={expense} onProof={actions.proof} />
        ))}
      </section>
      <div className="grid grid-cols-2 gap-2">
        <Button onClick={() => navigate("/reports")}>
          <FileText className="h-4 w-4" />
          View Monthly Report
        </Button>
        {canEditMoney(role) ? (
          <Button variant="secondary" onClick={() => actions.saved("Add Payment", "Payment entry saved in demo state.")}>
            <Banknote className="h-4 w-4" />
            Add Payment
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => actions.coming("Payment Entry")}>
            <Lock className="h-4 w-4" />
            Read Only
          </Button>
        )}
      </div>
    </div>
  );
}

function FloorPage({ role, setModal }: { role: Role; setModal: (modal: ModalState) => void }) {
  const navigate = useNavigate();
  const actions = useActions(setModal);
  const floorControls = role === "Floor Incharge";
  return (
    <div className="space-y-4">
      <PageHeader title={floorMoney.floor} subtitle="My Floor Money, houses, complaints and expenses." />
      <Card className="bg-white">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold text-slate-500">Floor Incharge</p>
            <p className="text-xl font-black">{floorMoney.incharge}</p>
          </div>
          <Button variant="secondary" onClick={() => actions.call("Call Floor Incharge", floorMoney.incharge)}>
            <PhoneCall className="h-4 w-4" />
            Call
          </Button>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-3">
        {[
          ["Collected", floorMoney.collected, "green"],
          ["Spent", floorMoney.spent, "red"],
          ["Balance", floorMoney.balance, "blue"],
          ["Pending", floorMoney.pending, "amber"]
        ].map(([label, value, tone]) => (
          <Card key={label as string} className="bg-white">
            <p className="text-xs font-extrabold text-slate-500">{label as string}</p>
            <p className="mt-1 text-2xl font-black">{formatMoney(value as number)}</p>
            <ProgressBar value={label === "Spent" ? 22 : 80} tone={tone === "red" ? "red" : tone === "blue" ? "blue" : "green"} />
          </Card>
        ))}
      </div>
      <Card className="bg-white">
        <h2 className="font-black">House Grid</h2>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {["201", "202", "203"].map((house) => (
            <span key={house} className="rounded-lg bg-trust-50 px-3 py-3 text-center text-sm font-black text-trust-700">{house}<br />Paid</span>
          ))}
          <span className="rounded-lg bg-amber-50 px-3 py-3 text-center text-sm font-black text-amber-700">204<br />Pending</span>
        </div>
      </Card>
      <Card className="bg-white">
        <h2 className="font-black">Floor Complaints</h2>
        <div className="mt-3 space-y-2">
          <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-bold text-blue">Light not working near stairs — Work Started</p>
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700">Water pressure low — Assigned</p>
        </div>
      </Card>
      <Card className="bg-white">
        <h2 className="font-black">Floor Expenses</h2>
        <div className="mt-3 space-y-2 text-sm font-bold text-slate-700">
          <p>Stairs Light Repair — ₹1,800 — Approved</p>
          <p>Cleaning Material — ₹600 — Approved</p>
        </div>
      </Card>
      {floorControls ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {["Mark follow-up", "Add floor expense request", "Post floor notice", "Manage floor complaints"].map((item) => (
            <Button key={item} variant="secondary" onClick={() => actions.saved(item, `${item} saved for floor demo.`)}>
              {item}
            </Button>
          ))}
        </div>
      ) : null}
      <Button onClick={() => navigate("/reports")} className="w-full">View Floor Report</Button>
    </div>
  );
}

function CommitteePage({ setModal }: { setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  return (
    <div className="space-y-4">
      <PageHeader title="Block 17 Committee" subtitle="Know who is responsible for what." />
      {[...committee, ...floorIncharges].map((member) => (
        <Card key={member.role} className="bg-white">
          <div className="flex items-start gap-3">
            <IconBadge icon={Users} tone="green" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-trust-700">{member.role}</p>
              <h2 className="text-xl font-black">{member.name}</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{member.responsibility}</p>
              <Button variant="secondary" onClick={() => actions.call("Contact", member.name)} className="mt-3 w-full">
                Contact
              </Button>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function HousePage({ setModal }: { setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  return (
    <div className="space-y-4">
      <PageHeader title="House 203" subtitle="2nd Floor · Owner: Mohan Babu · Owner Occupied" />
      <div className="grid grid-cols-2 gap-3">
        {[
          ["Monthly Maintenance", "₹1,000"],
          ["This Month", "Paid"],
          ["Festival Fund", "Paid"],
          ["CCTV Repair Fund", "Pending"]
        ].map(([label, value]) => (
          <Card key={label} className="bg-white">
            <p className="text-xs font-extrabold text-slate-500">{label}</p>
            <p className="mt-1 text-xl font-black">{value}</p>
          </Card>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-3">
        <Button onClick={() => actions.saved("Upload Payment Proof", "Payment proof upload saved in demo.")}>
          <Upload className="h-4 w-4" />
          Upload Payment Proof
        </Button>
        <Button variant="secondary" onClick={() => actions.proof("Receipt", "House 203")}>View My Receipts</Button>
        <Button variant="secondary" onClick={() => actions.saved("Payment History", "Payment history opened below.")}>View Payment History</Button>
      </div>
      <Card className="bg-white">
        <h2 className="font-black">Payment History</h2>
        <div className="mt-3 space-y-2 text-sm font-bold text-slate-700">
          <p>June Maintenance — ₹1,000 — Paid — Receipt #TB17-0624-203</p>
          <p>Ganesh Fund — ₹1,000 — Paid — Receipt #TB17-GAN-203</p>
          <p>CCTV Repair Fund — ₹500 — Pending</p>
        </div>
      </Card>
    </div>
  );
}

function ComplaintsPage({ role, complaintsState, setComplaintsState, setModal }: { role: Role; complaintsState: Complaint[]; setComplaintsState: (items: Complaint[]) => void; setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  const [category, setCategory] = useState("Water");
  const [message, setMessage] = useState("");
  const [priority, setPriority] = useState<Complaint["priority"]>("Normal");
  const categories = ["Water", "Electricity", "Cleaning", "Parking", "Lift", "Security", "Garbage", "Plumbing", "Other"];
  const worker = role === "Worker";

  function submitComplaint(event: React.FormEvent) {
    event.preventDefault();
    const title = message.trim() || `${category} complaint`;
    setComplaintsState([{ title, status: "New", priority }, ...complaintsState]);
    setMessage("");
    actions.saved("Complaint Raised", "Complaint added. Status: New.");
  }

  function markResolved(index: number) {
    const next = complaintsState.map((item, itemIndex) => itemIndex === index ? { ...item, status: "Resolved" as const } : item);
    setComplaintsState(next);
    actions.saved("Work Updated", "Complaint marked resolved in demo.");
  }

  return (
    <div className="space-y-4">
      <PageHeader title="Complaints" subtitle="Raise and track every problem clearly." />
      <Card className="bg-white">
        <form onSubmit={submitComplaint} className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-black">Raise Complaint</h2>
            <StatusPill tone="blue">Photo placeholder</StatusPill>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-lg border px-2 py-2 text-xs font-extrabold ${category === item ? "border-trust-600 bg-trust-50 text-trust-700" : "border-line bg-white text-slate-600"}`}
              >
                {item}
              </button>
            ))}
          </div>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Short message"
            className="min-h-24 w-full rounded-lg border border-line p-3 text-sm font-medium outline-none focus:border-trust-600"
          />
          <select value={priority} onChange={(event) => setPriority(event.target.value as Complaint["priority"])} className="w-full rounded-lg border border-line p-3 text-sm font-bold outline-none">
            <option>Normal</option>
            <option>High</option>
            <option>Emergency</option>
          </select>
          <Button type="submit" className="w-full">
            Raise Complaint
          </Button>
        </form>
      </Card>

      {worker ? (
        <Card className="bg-ink text-white">
          <h2 className="text-lg font-black">My Assigned Works</h2>
          <p className="mt-1 text-sm text-white/75">Worker can start work, mark resolved, upload completion photo.</p>
        </Card>
      ) : null}

      <div className="space-y-3">
        {complaintsState.map((item, index) => (
          <Card key={`${item.title}-${index}`} className="bg-white">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-extrabold">{item.title}</h3>
                {item.assignedTo ? <p className="text-sm text-slate-600">Assigned to: {item.assignedTo}</p> : null}
              </div>
              <StatusPill tone={item.status === "Resolved" ? "green" : item.status === "New" ? "amber" : "blue"}>{item.status}</StatusPill>
            </div>
            <p className="mt-3 text-xs font-extrabold text-slate-500">New → Assigned → Work Started → Resolved</p>
            {worker ? (
              <div className="mt-3 grid grid-cols-3 gap-2">
                <Button variant="secondary" onClick={() => actions.saved("Start Work", "Work started in demo.")}>Start Work</Button>
                <Button variant="secondary" onClick={() => markResolved(index)}>Mark Resolved</Button>
                <Button variant="secondary" onClick={() => actions.saved("Completion Photo", "Completion photo placeholder saved.")}>Upload Photo</Button>
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}

function SafetyPage({ setModal }: { setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  return (
    <div className="space-y-4">
      <PageHeader title="Safety Center" subtitle="Emergency help, visitors and family safety." />
      <Card className="bg-warn text-white">
        <div className="flex items-center gap-3">
          <IconBadge icon={AlertTriangle} tone="red" />
          <div>
            <h2 className="text-2xl font-black">Emergency Help</h2>
            <p className="text-sm text-white/85">Use only for urgent help.</p>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-2 gap-3">
        {emergencyContacts.map(([label, person, Icon]) => (
          <button key={label} type="button" onClick={() => actions.call(label, person)} className="rounded-lg border border-line bg-white p-4 text-left shadow-sm">
            <IconBadge icon={Icon} tone={label.includes("Police") || label.includes("Fire") ? "red" : "green"} />
            <p className="mt-3 text-sm font-extrabold">{label}</p>
            <p className="text-xs font-bold text-slate-500">{person}</p>
          </button>
        ))}
      </div>
      {["Security Alert", "Visitor Log", "Lost and Found", "Fire Safety Instructions", "Senior Citizen Support", "Emergency Meeting Notice"].map((item) => (
        <Card key={item} className="bg-white">
          <div className="flex items-center justify-between gap-3">
            <p className="font-extrabold">{item}</p>
            <Button variant="secondary" onClick={() => item === "Visitor Log" ? window.location.assign("/visitors") : actions.coming(item)}>Open</Button>
          </div>
        </Card>
      ))}
      <Card className="bg-white">
        <h2 className="font-black">Visitor Section</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm font-bold">
          <p className="rounded-lg bg-blue-50 p-3 text-blue">Today's visitors<br /><strong className="text-xl">12</strong></p>
          <p className="rounded-lg bg-trust-50 p-3 text-trust-700">Currently inside<br /><strong className="text-xl">3</strong></p>
          <p className="rounded-lg bg-amber-50 p-3 text-amber-700">Delivery entries<br /><strong className="text-xl">7</strong></p>
        </div>
      </Card>
    </div>
  );
}

function NoticesPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Notices" subtitle="Important updates from committee." />
      {notices.map((notice) => (
        <Card key={notice.title} className="bg-white">
          <div className="flex items-start gap-3">
            <IconBadge icon={Megaphone} tone="blue" />
            <div>
              <h2 className="text-lg font-black">{notice.title}</h2>
              <p className="mt-1 text-sm text-slate-700">{notice.body}</p>
              <p className="mt-2 text-xs font-extrabold text-slate-500">Type: {notice.type} · Posted by: {notice.by}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

function FestivalPage({ setModal }: { setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  const festival = { expected: 24000, collected: 18000, spent: 8500, balance: 9500, pending: 6000 };
  return (
    <div className="space-y-4">
      <PageHeader title="Festival Fund" subtitle="Ganesh Chaturthi" />
      <div className="grid grid-cols-2 gap-3">
        {Object.entries(festival).map(([label, value]) => (
          <Card key={label} className="bg-white">
            <p className="text-xs font-extrabold capitalize text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-black">{formatMoney(value)}</p>
          </Card>
        ))}
      </div>
      {[
        ["Decoration Advance", 5000],
        ["Pooja Items", 2000],
        ["Sound System Advance", 1500]
      ].map(([label, value]) => (
        <Card key={label as string} className="bg-white">
          <div className="flex items-center justify-between gap-3">
            <p className="font-extrabold">{label as string} — {formatMoney(value as number)}</p>
            <Button variant="secondary" onClick={() => actions.proof("Bill", label as string)}>Bill Proof</Button>
          </div>
        </Card>
      ))}
      <Card className="bg-white">
        <h2 className="font-black">Pending houses</h2>
        <p className="mt-2 text-sm font-bold text-warn">103, 204, 401, 502</p>
      </Card>
      <Button onClick={() => actions.saved("Festival Final Report", "Festival report opened in demo.")} className="w-full">
        View Festival Final Report
      </Button>
    </div>
  );
}

function ReportsPage({ role, setModal }: { role: Role; setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  return (
    <div className="space-y-4">
      <PageHeader title="Reports" subtitle={canSeeReports(role) ? "Clear reports for committee and auditors." : "Resident report preview."} />
      {[
        ["Monthly Money Report", `Opening Balance: ₹0\nCollected: ₹57,000\nSpent: ₹24,800\nClosing Balance: ₹32,200`],
        ["Floor-wise Report", "Ground Floor: ₹4,500 balance\n1st Floor: ₹5,200 balance\n2nd Floor: ₹6,500 balance\n3rd Floor: ₹5,000 balance\n4th Floor: ₹5,800 balance\n5th Floor: ₹5,200 balance"],
        ["Pending Houses Report", "House 103, 204, 401 pending"],
        ["Expense Proof Report", "All approved expenses have proof placeholders"],
        ["Complaint Report", "6 open complaints, 2 assigned, 1 work started"]
      ].map(([title, body]) => (
        <Card key={title} className="bg-white">
          <h2 className="text-lg font-black">{title}</h2>
          <p className="mt-2 whitespace-pre-line text-sm font-bold leading-relaxed text-slate-700">{body}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Button variant="secondary" onClick={() => actions.saved(title, "Report opened in demo.")}>View</Button>
            <Button variant="secondary" onClick={() => actions.coming("Print")}>
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button variant="secondary" onClick={() => actions.saved("CSV", "CSV download prepared in demo.")}>
              <Download className="h-4 w-4" />
              CSV
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}

function ActivityPage() {
  return (
    <div className="space-y-4">
      <PageHeader title="Activity History" subtitle="Every important action shown with person, role and time." />
      {activity.map(([action, person, role, time]) => (
        <Card key={`${action}-${time}`} className="bg-white">
          <p className="font-extrabold">{action}</p>
          <p className="mt-1 text-sm text-slate-600">{person} · {role} · {time}</p>
        </Card>
      ))}
    </div>
  );
}

function CollectionsPage({ role, setModal }: { role: Role; setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  return (
    <div className="space-y-4">
      <PageHeader title="Collections" subtitle="Maintenance, festival and repair collections." />
      {collections.map((item) => (
        <Card key={item.title} className="bg-white">
          <h2 className="text-lg font-black">{item.title}</h2>
          <p className="mt-2 text-sm font-bold text-slate-600">{item.progress}</p>
          <ProgressBar value={(item.collected / item.expected) * 100} />
          {canEditMoney(role) ? <Button onClick={() => actions.saved("Collection Updated", `${item.title} updated in demo.`)} className="mt-3 w-full">Update Collection</Button> : null}
        </Card>
      ))}
    </div>
  );
}

function ApprovalsPage({ role, setModal }: { role: Role; setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  return (
    <div className="space-y-4">
      <PageHeader title="Expense Approvals" subtitle={canApprove(role) ? "Review and approve expense requests." : "Read-only approval view."} />
      {expenses.map((expense) => (
        <Card key={expense.title} className="bg-white">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-black">{expense.title}</h2>
              <p className="text-sm font-bold text-slate-600">{formatMoney(expense.amount)} · {expense.fundUsed}</p>
            </div>
            <StatusPill>{expense.status}</StatusPill>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => actions.proof("Bill", expense.title)}>Proof</Button>
            {canApprove(role) ? (
              <Button onClick={() => actions.saved("Approved", `${expense.title} approved in demo.`)}>Approve</Button>
            ) : (
              <Button variant="secondary" onClick={() => actions.coming("Approval Locked")}>Read Only</Button>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}

function VisitorsPage({ role, setModal }: { role: Role; setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  const entries = [
    ["Delivery", "House 203", "Inside", "10:12 AM"],
    ["Guest", "House 401", "Left", "9:45 AM"],
    ["Service", "Lift Technician", "Inside", "9:10 AM"]
  ];
  return (
    <div className="space-y-4">
      <PageHeader title="Visitor Log" subtitle="Visitors, deliveries and service entries." />
      {role === "Security" ? <Button onClick={() => actions.saved("Visitor Added", "New visitor entry saved in demo.")} className="w-full">Add Visitor Entry</Button> : null}
      {entries.map(([type, house, status, time]) => (
        <Card key={`${type}-${time}`} className="bg-white">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-black">{type}</h2>
              <p className="text-sm font-bold text-slate-600">{house} · {time}</p>
            </div>
            <StatusPill tone={status === "Inside" ? "blue" : "green"}>{status}</StatusPill>
          </div>
        </Card>
      ))}
    </div>
  );
}

function MorePage() {
  return (
    <div className="space-y-4">
      <PageHeader title="More" subtitle="Committee, reports, visitors and settings." />
      <div className="grid gap-3 sm:grid-cols-2">
        {moreLinks.map((link) => {
          const Icon = link.icon;
          return (
            <a key={link.path} href={link.path} className="rounded-lg border border-line bg-white p-4 shadow-sm">
              <IconBadge icon={Icon} tone="blue" />
              <p className="mt-3 text-lg font-black">{link.label}</p>
            </a>
          );
        })}
      </div>
    </div>
  );
}

function SettingsPage({ role, setRole, setModal }: { role: Role; setRole: (role: Role) => void; setModal: (modal: ModalState) => void }) {
  const actions = useActions(setModal);
  return (
    <div className="space-y-4">
      <PageHeader title="Settings" subtitle="Demo mode, login setup and install note." />
      <Card className="bg-white">
        <h2 className="font-black">Demo Role</h2>
        <select value={role} onChange={(event) => setRole(event.target.value as Role)} className="mt-3 w-full rounded-lg border border-line p-3 text-sm font-bold">
          {roles.map((item) => <option key={item}>{item}</option>)}
        </select>
      </Card>
      <Card className="bg-white">
        <h2 className="font-black">Add to Phone</h2>
        <p className="mt-1 text-sm text-slate-600">Add this app to your phone home screen.</p>
        <Button variant="secondary" onClick={() => actions.saved("Install Note", "Use browser menu and choose Add to Home Screen.")} className="mt-3 w-full">Show Install Note</Button>
      </Card>
      <Card className="bg-white">
        <h2 className="font-black">Supabase</h2>
        <p className="mt-1 text-sm font-bold text-slate-600">{isSupabaseConfigured ? "Connected" : "Demo data shown"}</p>
      </Card>
    </div>
  );
}

function LoginPage({ setRole }: { setRole: (role: Role) => void }) {
  const navigate = useNavigate();
  return (
    <div className="space-y-4">
      <PageHeader title="Login / Demo Role Selector" subtitle={demoMode ? "Choose demo role." : "Login required when demo mode is off."} />
      <Card className="bg-white">
        <div className="grid gap-2">
          {roles.map((role) => (
            <button
              type="button"
              key={role}
              onClick={() => {
                setRole(role);
                navigate("/");
              }}
              className="rounded-lg border border-line px-4 py-3 text-left text-sm font-extrabold hover:border-trust-600"
            >
              {role}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}

function DemoTour({ step, next, close }: { step: number; next: () => void; close: () => void }) {
  const steps = [
    "Check Block Balance",
    "Tap Where Did Money Go",
    "Open Bill Proof",
    "Check My Floor Money",
    "Raise Complaint",
    "Open Safety Contacts",
    "View Committee Responsibility"
  ];
  return (
    <Modal title="Start 2-Minute Demo" onClose={close}>
      <div className="space-y-3">
        <p className="text-sm font-bold text-slate-600">Step {step + 1} of {steps.length}</p>
        <p className="text-xl font-black text-ink">{steps[step]}</p>
        <div className="space-y-2">
          {steps.map((item, index) => (
            <p key={item} className={`rounded-lg px-3 py-2 text-sm font-bold ${index === step ? "bg-trust-50 text-trust-700" : "bg-mist text-slate-500"}`}>
              {index + 1}. {item}
            </p>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={close}>Close</Button>
          <Button onClick={next}>{step === steps.length - 1 ? "Finish" : "Next Step"}</Button>
        </div>
      </div>
    </Modal>
  );
}

function AppRoutes() {
  const [role, setRole] = useState<Role>("Owner");
  const [modal, setModal] = useState<ModalState>(null);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [complaintsState, setComplaintsState] = useState<Complaint[]>(complaints);
  const startDemo = () => setTourStep(0);
  const tour = useMemo(() => ({
    next: () => setTourStep((current) => current === null || current >= 6 ? null : current + 1),
    close: () => setTourStep(null)
  }), []);

  return (
    <>
      <Routes>
        <Route element={<AppShell role={role} setRole={setRole} startDemo={startDemo} />}>
          <Route path="/" element={<HomePage role={role} setModal={setModal} />} />
          <Route path="/money" element={<MoneyPage role={role} setModal={setModal} />} />
          <Route path="/where-did-money-go" element={<WhereMoneyPage setModal={setModal} />} />
          <Route path="/floor" element={<FloorPage role={role} setModal={setModal} />} />
          <Route path="/house" element={<HousePage setModal={setModal} />} />
          <Route path="/complaints" element={<ComplaintsPage role={role} complaintsState={complaintsState} setComplaintsState={setComplaintsState} setModal={setModal} />} />
          <Route path="/safety" element={<SafetyPage setModal={setModal} />} />
          <Route path="/notices" element={<NoticesPage />} />
          <Route path="/committee" element={<CommitteePage setModal={setModal} />} />
          <Route path="/festival" element={<FestivalPage setModal={setModal} />} />
          <Route path="/reports" element={<ReportsPage role={role} setModal={setModal} />} />
          <Route path="/visitors" element={<VisitorsPage role={role} setModal={setModal} />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/collections" element={<CollectionsPage role={role} setModal={setModal} />} />
          <Route path="/approvals" element={<ApprovalsPage role={role} setModal={setModal} />} />
          <Route path="/settings" element={<SettingsPage role={role} setRole={setRole} setModal={setModal} />} />
          <Route path="/login" element={<LoginPage setRole={setRole} />} />
          <Route path="/more" element={<MorePage />} />
        </Route>
      </Routes>
      {modal ? <Modal title={modal.title} onClose={() => setModal(null)}>{modal.body}</Modal> : null}
      {tourStep !== null ? <DemoTour step={tourStep} next={tour.next} close={tour.close} /> : null}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
