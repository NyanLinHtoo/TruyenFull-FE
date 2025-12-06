import "./App.css";
import { RouterProvider } from "react-router-dom";
import AppRouter from "./routes/route";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppDataProvider } from "./contexts/AppDataContext";
import { BreadcrumbProvider } from "./contexts/BreadcrumbContext";
import { AuthProvider } from "./contexts/AuthContext";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppDataProvider>
          <BreadcrumbProvider>
            <RouterProvider router={AppRouter} />
          </BreadcrumbProvider>
        </AppDataProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
