export type Role = "buyer" | "seller";

export interface User {
    id: string;
    email: string;
    displayName: string;
    role: Role; // 👈 Güncellendi
    createdAt: Date;
    profile: {
        phone?: string;
        address?: string;
        bio?: string;
        avatar?: string;
    };
}

export interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (
        email: string,
        password: string,
        displayName: string,
        role: Role // 👈 Güncellendi
    ) => Promise<void>;
    logout: () => Promise<void>;
}
