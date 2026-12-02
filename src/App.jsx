import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { ThemeProvider } from "./context/ThemeContext";
import { IntroProvider } from "./context/IntroContext";
import AppRoutes from "./routes/AppRoutes";

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <IntroProvider>
            <ToastProvider>
              <AppRoutes />
            </ToastProvider>
          </IntroProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
