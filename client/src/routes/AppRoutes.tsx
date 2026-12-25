import { Routes, Route } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../components/layout/DashboardLayout";

import Dashboard from "../pages/Dashboard";
import ResourcePage from "../pages/ResourcePage";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import NotFound from "../pages/NotFound";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route
          path="/"
          element={
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          }
        />

        <Route
          path="/expenses"
          element={
            <DashboardLayout>
              <ResourcePage resource="expenses" />
            </DashboardLayout>
          }
        />

        <Route
          path="/purchases"
          element={
            <DashboardLayout>
              <ResourcePage resource="purchases" />
            </DashboardLayout>
          }
        />

        <Route
          path="/vendors"
          element={
            <DashboardLayout>
              <ResourcePage resource="vendors" />
            </DashboardLayout>
          }
        />

        <Route
          path="/transactions"
          element={
            <DashboardLayout>
              <ResourcePage resource="transactions" />
            </DashboardLayout>
          }
        />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}