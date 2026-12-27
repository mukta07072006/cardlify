import { Link } from "react-router-dom";
import { ClipboardList, LayoutDashboard, LayoutTemplate, Users } from "lucide-react";
import { cn } from "@/lib/utils";

export type ProjectTab = "overview" | "design" | "form" | "responses";

const TABS: { key: ProjectTab; label: string; icon: typeof LayoutDashboard; path: (id: string) => string }[] = [
  { key: "overview", label: "Overview", icon: LayoutDashboard, path: (id) => `/project/${id}` },
  { key: "design", label: "Design", icon: LayoutTemplate, path: (id) => `/project/${id}/editor` },
  { key: "form", label: "Form", icon: ClipboardList, path: (id) => `/project/${id}/forms` },
  { key: "responses", label: "Responses", icon: Users, path: (id) => `/project/${id}` },
];

/**
 * One workspace, four rooms. Overview and Responses share the project page
 * (responses are its main table); Design and Form are the two builders.
 */
export default function ProjectTabs({
  projectId,
  active,
  mode,
}: {
  projectId: string;
  active: ProjectTab;
  mode?: string | null;
}) {
  const tabs = TABS.filter((tab) => {
    if (mode === "form" && tab.key === "design") return false;
    if (mode === "card" && tab.key === "form") return false;
    return true;
  });
  return (
    <nav
      aria-label="Project workspace"
      className="flex gap-1 overflow-x-auto rounded-full border border-foreground/10 bg-white/[0.05] p-1"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          to={tab.path(projectId)}
          aria-current={active === tab.key ? "page" : undefined}
          className={cn(
            "flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition",
            active === tab.key
              ? "bg-lime text-black"
              : "text-foreground/55 hover:bg-white/[0.05] hover:text-foreground",
          )}
        >
          <tab.icon className="h-3.5 w-3.5" />
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
