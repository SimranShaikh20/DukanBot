import { Navigate, useLocation } from "react-router-dom";
import { ReactNode } from "react";
import { useStore } from "@/store/StoreProvider";

export const RequireAuth = ({ children }: { children: ReactNode }) => {
  const { session, authLoading } = useStore();
  const location = useLocation();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-10 w-10 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return <>{children}</>;
};
