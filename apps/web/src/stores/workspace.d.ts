import { type CompanySettings } from "../lib/productCatalog";
interface WorkspaceState {
    organizationId: string | null;
    settings: CompanySettings;
    settingsLoaded: boolean;
    setOrganizationId: (organizationId: string | null) => void;
    setSettings: (settings: CompanySettings) => void;
}
export declare const useWorkspaceStore: import("zustand").UseBoundStore<Omit<import("zustand").StoreApi<WorkspaceState>, "setState" | "persist"> & {
    setState(partial: WorkspaceState | Partial<WorkspaceState> | ((state: WorkspaceState) => WorkspaceState | Partial<WorkspaceState>), replace?: false | undefined): unknown;
    setState(state: WorkspaceState | ((state: WorkspaceState) => WorkspaceState), replace: true): unknown;
    persist: {
        setOptions: (options: Partial<import("zustand/middleware").PersistOptions<WorkspaceState, {
            organizationId: string | null;
        }, unknown>>) => void;
        clearStorage: () => void;
        rehydrate: () => Promise<void>;
        hasHydrated: () => boolean;
        onHydrate: (fn: (state: WorkspaceState) => void) => () => void;
        onFinishHydration: (fn: (state: WorkspaceState) => void) => () => void;
        getOptions: () => Partial<import("zustand/middleware").PersistOptions<WorkspaceState, {
            organizationId: string | null;
        }, unknown>>;
    };
}>;
export {};
