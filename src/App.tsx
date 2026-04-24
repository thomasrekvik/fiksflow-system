import { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CompanyProvider } from "./hooks/use-company";
import { ActiveLocationProvider } from "./hooks/use-active-location";
import BrandingApplier from "./components/BrandingApplier";

const FiksFlowLayout = lazy(() => import("./components/fixflow/FiksFlowLayout"));
const FiksFlowHome = lazy(() => import("./pages/fixflow/Home"));
const FiksFlowFeatures = lazy(() => import("./pages/fixflow/Features"));
const FiksFlowHowItWorks = lazy(() => import("./pages/fixflow/HowItWorks"));
const FiksFlowPricing = lazy(() => import("./pages/fixflow/Pricing"));
const FiksFlowContact = lazy(() => import("./pages/fixflow/Contact"));
const FiksFlowCheckout = lazy(() => import("./pages/fixflow/Checkout"));
const Index = lazy(() => import("./pages/Index"));
const BookRepair = lazy(() => import("./pages/BookRepair"));
const TrackRepair = lazy(() => import("./pages/TrackRepair"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const POS = lazy(() => import("./pages/POS"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Unsubscribe = lazy(() => import("./pages/Unsubscribe"));
const OrderProgram = lazy(() => import("./pages/OrderProgram"));
const SuperAdminLogin = lazy(() => import("./pages/superadmin/SuperAdminLogin"));
const SuperAdminDashboard = lazy(() => import("./pages/superadmin/SuperAdminDashboard"));
const SuperAdminSetup = lazy(() => import("./pages/superadmin/SuperAdminSetup"));

const queryClient = new QueryClient();

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
    Laster…
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <CompanyProvider>
          <ActiveLocationProvider>
            <BrandingApplier />
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<FiksFlowLayout />}>
                  <Route index element={<FiksFlowHome />} />
                  <Route path="features" element={<FiksFlowFeatures />} />
                  <Route path="how-it-works" element={<FiksFlowHowItWorks />} />
                  <Route path="pricing" element={<FiksFlowPricing />} />
                  <Route path="checkout" element={<FiksFlowCheckout />} />
                  <Route path="contact" element={<FiksFlowContact />} />
                </Route>
                <Route path="/ifiks" element={<Index />} />
                <Route path="/bestill" element={<BookRepair />} />
                <Route path="/spor" element={<TrackRepair />} />
                <Route path="/admin" element={<Navigate to="/" replace />} />
                <Route path="/admin/login" element={<Navigate to="/" replace />} />
                <Route path="/admin/change-password" element={<Navigate to="/" replace />} />
                <Route path="/t/:slug/admin" element={<AdminDashboard />} />
                <Route path="/t/:slug/admin/login" element={<AdminLogin />} />
                <Route path="/t/:slug/admin/change-password" element={<ChangePassword />} />
                <Route path="/pos" element={<POS />} />
                <Route path="/:slug" element={<AdminLogin />} />
                <Route path="/:slug/app" element={<AdminDashboard />} />
                <Route path="/:slug/pos" element={<POS />} />
                <Route path="/:slug/book" element={<BookRepair />} />
                <Route path="/:slug/change-password" element={<ChangePassword />} />
                <Route path="/unsubscribe" element={<Unsubscribe />} />
                <Route path="/bestill-program" element={<OrderProgram />} />
                <Route path="/superadmin/login" element={<SuperAdminLogin />} />
                <Route path="/superadmin/setup" element={<SuperAdminSetup />} />
                <Route path="/superadmin" element={<SuperAdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </ActiveLocationProvider>
        </CompanyProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
