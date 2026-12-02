type AuthMode = "sign-in" | "sign-up" | "reset-password";
export default function AuthPage({ mode }: {
    mode: AuthMode;
}): import("react").JSX.Element;
export {};
