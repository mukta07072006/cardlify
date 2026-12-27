import { lazy, Suspense, type ReactNode } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthProvider, useAuth } from "@/lib/auth";
import AppShell from "@/components/AppShell";

// Route-level code splitting: the editor, admin and PDF export no longer ship
// in the first load for landing-page and public-form visitors.
const Index = lazy(() => import("./pages/Index"));
const Auth = lazy(() => import("./pages/Auth"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Admin = lazy(() => import("./pages/Admin"));
const Profile = lazy(() => import("./pages/Profile"));
const NewProject = lazy(() => import("./pages/NewProject"));
const TemplateEditor = lazy(() => import("./pages/TemplateEditor"));
const ProjectDetails = lazy(() => import("./pages/ProjectDetails"));
const SubmissionForm = lazy(() => import("./pages/SubmissionForm"));
const FormBuilder = lazy(() => import("./pages/FormBuilder"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Pricing = lazy(() => import("./pages/Pricing"));
const EliteAdmin = lazy(() => import("./pages/EliteAdmin"));
const Templates = lazy(() => import("./pages/Templates"));
const LovelyPeoples = lazy(() => import("./pages/lovelyPeople"));
const ProjectViewer = lazy(() => import("./pages/ProjectViewer"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Loader2 className="h-7 w-7 animate-spin text-foreground/40" />
    </div>
  );
}

/** Signed-in area guard; remembers where the user was headed. */
function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageFallback />;
  if (!user) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Sonner />
        <div className="pixel-grid-bg">
          <BrowserRouter>
            <Suspense fallback={<PageFallback />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/pricing" element={<Pricing />} />
                <Route path="/templates" element={<Templates />} />
                <Route path="/lovelypeoples" element={<LovelyPeoples />} />
                {/* Public participant page: slug or legacy UUID */}
                <Route path="/submit/:projectId" element={<SubmissionForm />} />
                <Route path="/f/:projectId" element={<SubmissionForm />} />

                {/* Workspace: shell mounts once, pages swap in the outlet */}
                <Route element={<RequireAuth><AppShell /></RequireAuth>}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/admin" element={<Admin />} />
                  <Route path="/admin/elite" element={<EliteAdmin />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/project/new" element={<NewProject />} />
                  <Route path="/project/:projectId" element={<ProjectDetails />} />
                  <Route path="/project/:projectId/forms" element={<FormBuilder />} />
                  <Route path="/project/:projectId/viewer" element={<ProjectViewer />} />
                </Route>
                {/* Editor stays full-screen for canvas room */}
                <Route path="/project/:projectId/editor" element={<RequireAuth><TemplateEditor /></RequireAuth>} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </div>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
