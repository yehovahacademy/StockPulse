import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { GuestRoute, ProtectedRoute } from "./ProtectedRoute";
import { Spinner } from "../components/ui/States";

// Each page is its own chunk — the landing page doesn't download the dashboard code
const Landing = lazy(() => import("../pages/Landing/Landing"));
const Login = lazy(() => import("../pages/Auth/Login"));
const Register = lazy(() => import("../pages/Auth/Register"));
const AppLayout = lazy(() => import("../layouts/AppLayout"));
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));
const Stocks = lazy(() => import("../pages/Stocks/Stocks"));
const StockDetail = lazy(() => import("../pages/Stocks/StockDetail"));
const Watchlist = lazy(() => import("../pages/Watchlist/Watchlist"));
const Portfolio = lazy(() => import("../pages/Portfolio/Portfolio"));
const Assistant = lazy(() => import("../pages/Assistant/Assistant"));
const NotFound = lazy(() => import("../pages/NotFound"));

function PageLoader() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-violet">
      <Spinner className="h-7 w-7" />
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<Landing />} />

        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/stocks" element={<Stocks />} />
            <Route path="/stocks/:symbol" element={<StockDetail />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/assistant" element={<Assistant />} />
          </Route>
        </Route>

        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
