import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { createBrowserRouter, RouterProvider } from "react-router";
import "@fontsource/rubik/hebrew-400.css";
import "@fontsource/rubik/hebrew-500.css";
import "@fontsource/rubik/hebrew-700.css";
import "@fontsource/rubik/latin-400.css";
import "@fontsource/rubik/latin-500.css";
import "@fontsource/rubik/latin-700.css";
import "@fontsource/suez-one/hebrew-400.css";
import "@fontsource/suez-one/latin-400.css";
import "./i18n";
import "./styles/theme.css";
import { queryClient } from "./app/session";
import App from "./App";

// A data router, so a page can hold a navigation (`useBlocker`) and scroll positions come back on
// Back and Forward (`ScrollRestoration`). The app's own routes stay in <Routes> under one catch-all,
// because which routes exist depends on the session.
const router = createBrowserRouter([{ path: "*", element: <App /> }]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
