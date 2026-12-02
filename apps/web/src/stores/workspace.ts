import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultCompanySettings, type CompanySettings } from "../lib/productCatalog";

interface WorkspaceState {
  organizationId: string | null;
  settings: CompanySettings;
  settingsLoaded: boolean;
  setOrganizationId: (organizationId: string | null) => void;
  setSettings: (settings: CompanySettings) => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set) => ({
      organizationId: null,
      settings: defaultCompanySettings,
      settingsLoaded: false,
      setOrganizationId: (organizationId) => set({ organizationId, settings: defaultCompanySettings, settingsLoaded: false }),
      setSettings: (settings) => set({ settings, settingsLoaded: true })
    }),
    {
      name: "worksphere-workspace",
      partialize: (state) => ({ organizationId: state.organizationId })
    }
  )
);
