import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ShieldCheck, Sparkles } from "lucide-react";
import { bottomNav, demoMode, resident, roles } from "../data/demoData";
import type { Role } from "../types";
import { Button } from "./ui";

export function AppShell({
  role,
  setRole,
  startDemo
}: {
  role: Role;
  setRole: (role: Role) => void;
  startDemo: () => void;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const roleCopy = role === "Owner" ? resident.subtitle : `${role} · Block 17`;

  return (
    <div className="min-h-screen bg-mist text-ink">
      <div className="mx-auto min-h-screen max-w-5xl bg-mist pb-24 lg:grid lg:grid-cols-[260px_1fr] lg:pb-0">
        <aside className="hidden border-r border-line bg-white/90 p-5 lg:block">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-lg bg-trust-600 text-white">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-none">TrustBlock 17</p>
              <p className="mt-1 text-xs font-bold text-trust-700">Every Rupee Clear</p>
            </div>
          </div>
          <nav className="space-y-1">
            {bottomNav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-bold ${
                      isActive ? "bg-trust-50 text-trust-700" : "text-slate-600 hover:bg-mist"
                    }`
                  }
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={startDemo}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-lg bg-ink px-4 py-3 text-sm font-extrabold text-white"
          >
            <Sparkles className="h-4 w-4" />
            Start 2-Minute Demo
          </button>
        </aside>

        <main className="mx-auto w-full max-w-3xl px-4 pt-4 lg:px-8 lg:py-7">
          <div className="sticky top-0 z-30 -mx-4 mb-4 border-b border-line bg-white/95 px-4 py-3 backdrop-blur lg:static lg:mx-0 lg:rounded-lg lg:border lg:bg-white">
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => navigate("/")} className="text-left">
                <p className="text-lg font-extrabold leading-tight">TrustBlock 17</p>
                <p className="text-xs font-bold text-trust-700">Every Rupee Clear. Every Resident Safe.</p>
              </button>
              <Button onClick={startDemo} variant="secondary" className="hidden sm:inline-flex">
                <Sparkles className="h-4 w-4" />
                Demo
              </Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-mist px-3 py-2 text-xs font-bold text-slate-700">{roleCopy}</span>
              {demoMode ? (
                <label className="flex items-center gap-2 rounded-lg border border-line bg-white px-2 py-1 text-xs font-extrabold text-slate-600">
                  Demo Mode
                  <select
                    value={role}
                    onChange={(event) => setRole(event.target.value as Role)}
                    className="rounded-md border border-line bg-white px-2 py-1 text-xs font-bold text-ink outline-none"
                  >
                    {roles.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              ) : (
                <Button to="/login" variant="secondary">
                  Login
                </Button>
              )}
            </div>
          </div>
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white px-1 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-2 shadow-[0_-12px_35px_rgba(19,35,31,0.10)] lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-6">
          {bottomNav.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex min-h-[3.6rem] flex-col items-center justify-center gap-1 rounded-lg text-[0.68rem] font-extrabold ${
                  active ? "text-trust-700" : "text-slate-500"
                }`}
              >
                <Icon className={`h-5 w-5 ${active ? "stroke-[3]" : ""}`} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
