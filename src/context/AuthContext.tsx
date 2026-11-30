import {
    createContext,
    useContext,
    useState,
    type ReactNode,
    useEffect,
    useRef
} from "react";

import type {
    UserDto,
    LoginRequest,
    LoginResponse
} from "../services/types";

import { apiRequest, setAccessToken as setApiAccessToken } from "../services/api";

interface AuthContextType {
    user: UserDto | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {

    const [user, setUser] = useState<UserDto | null>(null);
    const [accessToken, setAccessToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const initialized = useRef(false);


    // Restore the session when the application starts.
    useEffect(() => {

        if (initialized.current) {
            return;
        }

        initialized.current = true;

        async function restoreSession() {

            try {

                // Step 1: Ask backend for a new access token.
                const response = await apiRequest<LoginResponse>(
                    "/auth/refresh",
                    {
                        method: "POST"
                    }
                );

                // Step 2: Retrieve the logged-in user.
                const loggedInUser = await apiRequest<UserDto>(
                    "/auth/me",
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${response.token}`
                        }
                    }
                );

                // Step 3: Restore authentication state.
                setAccessToken(response.token);
                setApiAccessToken(response.token);
                setUser(loggedInUser);

            } catch (error) {

                // No valid refresh cookie means the user is logged out.
                setAccessToken(null);
                setApiAccessToken(null);
                setUser(null);

            } finally {

                setIsLoading(false);

            }
        }

        restoreSession();

    }, []);

    async function login(email: string, password: string) {

        const request: LoginRequest = {
            email: email,
            password: password
        };

        // Step 1: Send credentials to the backend.
        // Backend returns an access token and sets the refresh cookie.
        const response = await apiRequest<LoginResponse>("/auth/login", {
            method: "POST",
            body: JSON.stringify(request)
        });

        // Step 2: Use the access token to retrieve the logged-in user.
        const loggedInUser = await apiRequest<UserDto>("/auth/me", {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${response.token}`
            }
        });

        // Step 3: Store authentication information in React state.
        setAccessToken(response.token);
        setApiAccessToken(response.token);
        setUser(loggedInUser);
    }

    async function logout() {

        try {

            // Ask the backend to clear the refresh token cookie.
            await apiRequest<void>("/auth/logout", {
                method: "POST"
            });

        } finally {

            // Clear authentication state in React.
            setAccessToken(null);
            setApiAccessToken(null);
            setUser(null);

        }
    }
    console.log("Auth state:", {
    isAuthenticated: accessToken !== null,
    accessToken: accessToken,
    user: user
});

    return (
        <AuthContext.Provider
            value={{
                user,
                accessToken,
                isAuthenticated: accessToken !== null,
                isLoading,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {

    const context = useContext(AuthContext);

    if (context === null) {
        throw new Error("useAuth must be used inside AuthProvider");
    }

    return context;
}