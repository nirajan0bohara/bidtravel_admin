import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Layout from "../components/Layout/Layout";
import Loading from "../components/UI/Loading";

// Lazy loaded components
const Login = lazy(() => import("../pages/Login"));
const Dashboard = lazy(() => import("../pages/Dashboard"));
const UserList = lazy(() => import("../pages/UserList"));
const AgencyList = lazy(() => import("../pages/AgencyList"));
const AgencyDetail = lazy(() => import("../pages/AgencyDetail"));
const NotFound = lazy(() => import("../pages/NotFound"));

// Auth wrapper component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, isLoading } = useAuth();

  console.log("isAuthenticated", isAuthenticated);

  if (isLoading) {
    return <Loading />;
  }

  return isAuthenticated ? (
    <Layout>{children}</Layout>
  ) : (
    <Navigate to="/login" replace />
  );
};

const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <UserList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agencies"
          element={
            <ProtectedRoute>
              <AgencyList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/agencies/:id"
          element={
            <ProtectedRoute>
              <AgencyDetail />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
