"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile,
    sendEmailVerification,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import type { User, AuthContextType } from "@/types/user";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                await firebaseUser.reload(); // ✅ emailVerified bilgisini güncelle

                if (!firebaseUser.emailVerified) {
                    setUser(null); // ❌ Doğrulanmamış kullanıcı uygulamada görünmez
                    setLoading(false);
                    return;
                }

                const userDoc = await getDoc(doc(db, "users", firebaseUser.uid));
                if (userDoc.exists()) {
                    const userData = userDoc.data();
                    setUser({
                        id: firebaseUser.uid,
                        email: firebaseUser.email!,
                        displayName: firebaseUser.displayName!,
                        role: userData.role,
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
        const { user } = await signInWithEmailAndPassword(auth, email, password);

        await user.reload(); // emailVerified en güncel olsun
        if (!user.emailVerified) {
            await signOut(auth);
            const error: any = new Error("Email not verified");
            error.code = "EMAIL_NOT_VERIFIED";
            throw error;
        }
    };

    const register = async (
        email: string,
        password: string,
        displayName: string,
        role: "buyer" | "seller"
    ) => {
        const { user: firebaseUser } = await createUserWithEmailAndPassword(
            auth,
            email,
            password
        );

        await updateProfile(firebaseUser, { displayName });

        await setDoc(doc(db, "users", firebaseUser.uid), {
            email,
            displayName,
            role,
            createdAt: new Date(),
            profile: {},
        });

        const redirectUrl =
            process.env.NODE_ENV === "development"
                ? "http://localhost:3000/verify_email"
                : "https://printpazar.com/verify_email";

        await sendEmailVerification(firebaseUser, {
            url: redirectUrl,
            handleCodeInApp: false,
        });

        return { user: firebaseUser };
    };

    const logout = async () => {
        await signOut(auth);
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
