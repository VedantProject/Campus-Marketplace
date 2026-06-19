import { createBrowserRouter } from "react-router-dom";
import { AppLayout } from "../components/layout/AppLayout";
import { AdminPage } from "../pages/AdminPage";
import { LoginPage, RegisterPage } from "../pages/AuthPages";
import { DashboardPage } from "../pages/DashboardPage";
import { HomePage } from "../pages/HomePage";
import { ListingDetailPage } from "../pages/ListingDetailPage";
import { ListingFormPage } from "../pages/ListingFormPage";
import { MarketplacePage } from "../pages/MarketplacePage";
import { MessagesPage } from "../pages/MessagesPage";
import { ProfilePage } from "../pages/ProfilePage";
import { WantedPage } from "../pages/WantedPage";
import { WishlistPage } from "../pages/WishlistPage";
import { ProtectedRoute } from "./ProtectedRoute";

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/marketplace", element: <MarketplacePage /> },
      { path: "/marketplace/:id", element: <ListingDetailPage /> },
      { path: "/wanted", element: <WantedPage /> },
      { path: "/login", element: <LoginPage /> },
      { path: "/register", element: <RegisterPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/marketplace/new", element: <ListingFormPage /> },
          { path: "/messages", element: <MessagesPage /> },
          { path: "/dashboard", element: <DashboardPage /> },
          { path: "/wishlist", element: <WishlistPage /> },
          { path: "/profile", element: <ProfilePage /> }
        ]
      },
      {
        element: <ProtectedRoute adminOnly />,
        children: [{ path: "/admin", element: <AdminPage /> }]
      }
    ]
  }
]);
