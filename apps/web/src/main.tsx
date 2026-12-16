import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./app/App";
import { ThemeProvider } from "./lib/theme";
import "./styles.css";

// Adobe Fonts (Typekit). Create a kit at fonts.adobe.com including
// Source Sans 3 and Source Serif 4, then set VITE_ADOBE_FONTS_KIT_ID.
// Without a kit ID the same families load from Google Fonts (see index.html).
const adobeKitId = import.meta.env.VITE_ADOBE_FONTS_KIT_ID as string | undefined;
if (adobeKitId) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://use.typekit.net/${adobeKitId}.css`;
  document.head.append(link);
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 }
  }
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
