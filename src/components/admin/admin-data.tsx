"use client";

import { createContext, useContext, useMemo } from "react";
import * as actions from "@/app/admin/actions";
import { emptyAdminData, type AdminData } from "@/lib/admin/admin-data-shape";

type AdminState = AdminData & {
  saveProduct: typeof actions.saveProduct;
  deleteProduct: typeof actions.deleteProduct;
  adjustStock: typeof actions.adjustStock;
  setOrderStatus: typeof actions.setOrderStatus;
  saveSettings: typeof actions.saveSettings;
};

/** Wraps a Server Action so a failure shows up instead of passing silently. */
function report<A extends unknown[]>(action: (...args: A) => Promise<actions.ActionResult>) {
  return async (...args: A) => {
    const result = await action(...args);
    if (result.error) alert(result.error);
    return result;
  };
}

const bound = {
  saveProduct: actions.saveProduct,
  deleteProduct: report(actions.deleteProduct),
  adjustStock: report(actions.adjustStock),
  setOrderStatus: report(actions.setOrderStatus),
  saveSettings: actions.saveSettings,
};

const AdminContext = createContext<AdminState>({ ...emptyAdminData, ...bound });

/** Holds the admin data read on the server; Server Actions refresh it after every change. */
export function AdminDataProvider({ data, children }: { data: AdminData; children: React.ReactNode }) {
  const value = useMemo(() => ({ ...data, ...bound }), [data]);
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin<T>(selector: (state: AdminState) => T): T {
  return selector(useContext(AdminContext));
}
