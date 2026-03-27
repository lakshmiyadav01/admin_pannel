import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";

function AppContent() {
  const { isAuth } = useAuth();
  return isAuth ? <Dashboard /> : <LoginPage />;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "#1a1a24",
            color: "#f0f0f5",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "12px",
            padding: "12px 16px",
            fontSize: "14px",
          },
          success: { iconTheme: { primary: "#10b981", secondary: "#1a1a24" } },
          error:   { iconTheme: { primary: "#ef4444", secondary: "#1a1a24" } },
        }}
      />
      <AppContent />
    </AuthProvider>
  );
}
