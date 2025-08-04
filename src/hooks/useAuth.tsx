"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

// Eğer /types/user.ts içindeyse orada da `userType` => `role` olarak değiştir
import type { User, AuthContextType } from "@/types/user";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    setUser({
                        id: firebaseUser.uid,
                        email: firebaseUser.email!,
                        displayName: firebaseUser.displayName!,
                        role: userData.role, // 👈 Güncel alan
                        createdAt: userData.createdAt?.toDate?.() ?? new Date(),
                        profile: userData.profile || {},
                    });
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const login = async (email: string, password: string) => {
        await signInWithEmailAndPassword(auth, email, password);
    };

    const register = async (
        email: string,
        password: string,
        displayName: string,
        role: "buyer" | "seller" // 👈 Burada artık `role` kullanılıyor
    ) => {
        const { user: firebaseUser } = await createUserWithEmailAndPassword(auth, email, password);

        await updateProfile(firebaseUser, { displayName });

        await setDoc(doc(db, "users", firebaseUser.uid), {
            email,
            displayName,
            role, // 👈 Burada da
            createdAt: new Date(),
            profile: {},
        });
    };

    const logout = async () => {
        await signOut(auth);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
