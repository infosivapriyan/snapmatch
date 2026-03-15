import { createBrowserRouter } from "react-router";
import ProtectedRoute from "./components/ui/ProtectedRoute";

// Super Admin
import SuperAdminLogin from "./pages/super-admin/SuperAdminLogin";
import SuperAdminDashboard from "./pages/super-admin/SuperAdminDashboard";
import PhotographerManagement from "./pages/super-admin/PhotographerManagement";
import CreatePhotographer from "./pages/super-admin/CreatePhotographer";
import PhotographerProfile from "./pages/super-admin/PhotographerProfile";
import EventManagement from "./pages/super-admin/EventManagement";
import StorageMonitoring from "./pages/super-admin/StorageMonitoring";

// Photographer
import PhotographerLogin from "./pages/photographer/PhotographerLogin";
import PhotographerDashboard from "./pages/photographer/PhotographerDashboard";
import CreateEvent from "./pages/photographer/CreateEvent";
import MyEvents from "./pages/photographer/MyEvents";
import PhotoUpload from "./pages/photographer/PhotoUpload";
import QRCodes from "./pages/photographer/QRCodes";
import Analytics from "./pages/photographer/Analytics";

// Guest
import QRScanEvent from "./pages/guest/QRScanEvent";

// Layouts
import SuperAdminLayout from "./layouts/SuperAdminLayout";
import PhotographerLayout from "./layouts/PhotographerLayout";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <SuperAdminLogin />,
  },
  {
    path: "/super-admin",
    children: [
      { index: true, element: <SuperAdminLogin /> },
      {
        element: <ProtectedRoute role="admin"><SuperAdminLayout /></ProtectedRoute>,
        children: [
          { path: "dashboard", element: <SuperAdminDashboard /> },
          { path: "photographers", element: <PhotographerManagement /> },
          { path: "photographers/create", element: <CreatePhotographer /> },
          { path: "photographers/:id", element: <PhotographerProfile /> },
          { path: "events", element: <EventManagement /> },
          { path: "storage", element: <StorageMonitoring /> },
        ],
      },
    ],
  },
  {
    path: "/photographer",
    children: [
      { index: true, element: <PhotographerLogin /> },
      {
        element: <ProtectedRoute role="photographer"><PhotographerLayout /></ProtectedRoute>,
        children: [
          { path: "dashboard", element: <PhotographerDashboard /> },
          { path: "events/create", element: <CreateEvent /> },
          { path: "events", element: <MyEvents /> },
          { path: "events/:id/upload", element: <PhotoUpload /> },
          { path: "qr-codes", element: <QRCodes /> },
          { path: "analytics", element: <Analytics /> },
        ],
      },
    ],
  },
  {
    path: "/event/:eventId",
    element: <QRScanEvent />,
  },
  {
    path: "*",
    element: (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-primary mb-2">404</h1>
          <p className="text-muted-foreground">Page not found</p>
        </div>
      </div>
    ),
  },
]);
