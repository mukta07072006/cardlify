import type { ReactNode } from "react";
import { Suspense } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Crown, FolderOpen, LayoutTemplate, Loader2, LogOut, Shield, User } from "lucide-react";
import { Wordmark } from "@/components/studio";
import { useAuth } from "@/lib/auth";
import { useUserRole } from "@/hooks/useUserRole";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "Projects", icon: FolderOpen },
  { to: "/templates", label: "Templates", icon: LayoutTemplate },
  { to: "/pricing", label: "Pricing", icon: Crown },
  { to: "/profile", label: "Profile", icon: User },
];

/**
 * Signed-in workspace shell as a layout route: the sidebar mounts once and
 * only the page content swaps on navigation (no sidebar refresh/flash).
 */
export default function AppShell({ children }: { children?: ReactNode }) {
  const { signOut } = useAuth();
  const { isAdmin, isElite } = useUserRole();
  const navigate = useNavigate();

  const links = [
    ...NAV,
    ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: Shield }] : []),
  ];

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen flex-col border-r border-white/10 bg-black/35 px-5 py-7 text-paper backdrop-blur-xl lg:flex">
        <Link to="/" aria-label="Cardlify home">
          <Wordmark className="text-paper" />
        </Link>
        <span
          className={cn(
            "mono-label mt-6 w-fit rounded-full px-3 py-1.5 text-[9px]",
            isElite ? "bg-lime font-semibold text-black" : "border border-paper/25 text-paper/60",
          )}
        >
          {isElite ? "Elite member" : "Free plan"}
        </span>
        <nav aria-label="Workspace" className="mt-8 flex flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition",
                  isActive
                    ? "bg-lime font-medium text-black"
                    : "text-paper/55 hover:bg-paper/10 hover:text-paper",
                )
              }
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-1">
          {!isElite && (
            <button
              type="button"
              onClick={() => navigate("/pricing")}
              className="flex items-center gap-3 rounded-full bg-lime px-4 py-2.5 text-left text-sm font-semibold text-black transition hover:brightness-105"
            >
              <Crown className="h-4 w-4" /> Get 1 month free Elite
            </button>
          )}
          <button
            type="button"
            onClick={signOut}
            className="flex items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm text-paper/55 transition hover:bg-paper/10 hover:text-paper"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="min-w-0">
        {/* Top bar (mobile / tablet) */}
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#070d05]/85 backdrop-blur-xl lg:hidden">
          <div className="flex h-16 items-center justify-between gap-3 px-5">
            <Link to="/" aria-label="Cardlify home">
              <Wordmark />
            </Link>
            <nav aria-label="Workspace" className="flex items-center gap-1">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  aria-label={link.label}
                  className={({ isActive }) =>
                    cn(
                      "grid h-9 w-9 place-items-center rounded-full transition",
                      isActive ? "bg-lime text-black" : "text-foreground/50",
                    )
                  }
                >
                  <link.icon className="h-4 w-4" />
                </NavLink>
              ))}
              <button
                type="button"
                onClick={signOut}
                aria-label="Sign out"
                className="grid h-9 w-9 place-items-center rounded-full text-foreground/50"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </nav>
          </div>
        </header>
        <Suspense
          fallback={
            <div className="flex min-h-[60vh] items-center justify-center">
              <Loader2 className="h-7 w-7 animate-spin text-lime/70" />
            </div>
          }
        >
          {children ?? <Outlet />}
        </Suspense>
      </div>
    </div>
  );
}
