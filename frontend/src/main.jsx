import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { store } from "@/store/store";
import "@/styles/globals.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <Provider store={store}>
      <BrowserRouter>
        <App />
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#080D1A",
              color: "#E2F0FF",
              border: "1px solid rgba(0,245,255,0.15)",
              boxShadow: "0 0 30px rgba(0,245,255,0.08), 0 24px 48px rgba(0,0,0,0.6)",
              borderRadius: 0,
              clipPath: "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))",
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: 12,
              letterSpacing: "0.04em",
            },
            success: {
              iconTheme: { primary: "#00FF88", secondary: "#E2F0FF" },
            },
            error: { duration: 6000 },
          }}
        />
      </BrowserRouter>
    </Provider>
  </React.StrictMode>
);
