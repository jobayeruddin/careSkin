"use client";

import * as React from "react";

interface AdminModeContextValue {
  adminMode: boolean;
  setAdminMode: (value: boolean) => void;
}

const AdminModeContext = React.createContext<AdminModeContextValue | null>(
  null,
);

const STORAGE_KEY = "careskin:admin-mode";

export function AdminModeProvider({ children }: { children: React.ReactNode }) {
  const [adminMode, setAdminModeState] = React.useState(false);

  React.useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "1") {
        setAdminModeState(true);
      }
    } catch {
      // storage unavailable — stay in default (off)
    }
  }, []);

  const setAdminMode = React.useCallback((value: boolean) => {
    setAdminModeState(value);
    try {
      window.localStorage.setItem(STORAGE_KEY, value ? "1" : "0");
    } catch {
      // storage unavailable — state still applies for this session
    }
  }, []);

  const value = React.useMemo(
    () => ({ adminMode, setAdminMode }),
    [adminMode, setAdminMode],
  );

  return (
    <AdminModeContext.Provider value={value}>
      {children}
    </AdminModeContext.Provider>
  );
}

export function useAdminMode(): AdminModeContextValue {
  const context = React.useContext(AdminModeContext);

  if (!context) {
    throw new Error("useAdminMode must be used within AdminModeProvider");
  }

  return context;
}
