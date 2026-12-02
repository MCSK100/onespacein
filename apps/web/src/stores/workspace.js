import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultCompanySettings } from "../lib/productCatalog";
export const useWorkspaceStore = create()(persist((set) => ({
    organizationId: null,
    settings: defaultCompanySettings,
    settingsLoaded: false,
    setOrganizationId: (organizationId) => set({ organizationId, settings: defaultCompanySettings, settingsLoaded: false }),
    setSettings: (settings) => set({ settings, settingsLoaded: true })
}), {
    name: "worksphere-workspace",
    partialize: (state) => ({ organizationId: state.organizationId })
}));
