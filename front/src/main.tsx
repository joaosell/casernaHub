import "antd/dist/reset.css";
import "./styles.css";
import { App, ConfigProvider } from "antd";
import ptBR from "antd/locale/pt_BR";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import { AuthProvider } from "./auth/AuthProvider";
import { router } from "./routes/router";
import { appTheme } from "./theme";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider locale={ptBR} theme={appTheme}>
      <App>
        <AuthProvider>
          <RouterProvider router={router} />
        </AuthProvider>
      </App>
    </ConfigProvider>
  </StrictMode>,
);
