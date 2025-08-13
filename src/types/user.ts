import type { User as FirebaseUser } from "firebase/auth";

export type Role = "buyer" | "seller";

export interface User {
    // 🔽 yeni alan
    uid: string;                         // Firebase UID
    emailVerified?: boolean;
    phoneVerified?: boolean;

    id: string;
    email: string;
    displayName: string;
    role: Role;
    createdAt: Date;

    // 🔽 seller.tsx uyumu için eklendi
    photoURL?: string | null; // Firebase kullanıcı fotoğraf URL'si

    profile: {
        phone?: string;
        address?: string;
        bio?: string;
        avatar?: string; // özel avatar alanın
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
        role: Role
    ) => Promise<{ user: FirebaseUser }>;
    logout: () => Promise<void>;
}
