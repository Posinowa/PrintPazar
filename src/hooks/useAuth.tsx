'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  sendEmailVerification,
  fetchSignInMethodsForEmail,
  AuthError,
  AuthErrorCodes,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  onSnapshot, // 👈 eklendi
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/firebase';
import type { AppUser, AuthContextType } from '../lib/types';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapAuthError(e: AuthError) {
  switch (e.code) {
    case AuthErrorCodes.EMAIL_EXISTS:
      return 'Bu e-posta zaten kayıtlı. Lütfen giriş yapın.';
    case AuthErrorCodes.WEAK_PASSWORD:
      return 'Şifreniz en az 6 karakter olmalı.';
    case AuthErrorCodes.INVALID_EMAIL:
      return 'Geçersiz e-posta biçimi.';
    case 'EMAIL_NOT_VERIFIED':
      return 'E-posta henüz doğrulanmamış.';
    default:
      return e.message ?? 'Bir hata oluştu.';
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        if (firebaseUser) {
          // emailVerified bilgisini tazele
          await firebaseUser.reload();

          // Doğrulanmamış kullanıcıyı global state'e koymuyoruz
          if (!firebaseUser.emailVerified) {
            setUser(null);
            setLoading(false);
            return;
          }

          const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (snap.exists()) {
            const data = snap.data() as any;
            setUser({
              uid: firebaseUser.uid,
              id: firebaseUser.uid, // geriye dönük uyum
              email: firebaseUser.email!,
              emailVerified: firebaseUser.emailVerified,
              phoneVerified: data.phoneVerified ?? false,
              displayName: firebaseUser.displayName || '',
              role: data.role,
              createdAt: data.createdAt?.toDate?.() ?? new Date(),
              profile: data.profile || {},
              photoURL: firebaseUser.photoURL || null,
            });
          } else {
            // users dokümanı yoksa minimal set ile yine kullanıcıyı aktar
            setUser({
              uid: firebaseUser.uid,
              id: firebaseUser.uid,
              email: firebaseUser.email!,
              emailVerified: firebaseUser.emailVerified,
              phoneVerified: false,
              displayName: firebaseUser.displayName || '',
              role: 'buyer',
              createdAt: new Date(),
              profile: {},
              photoURL: firebaseUser.photoURL || null,
            });
          }
        } else {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const login = async (email: string, password: string) => {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    await user.reload();
    if (!user.emailVerified) {
      await firebaseSignOut(auth);
      const err: any = new Error('Email not verified');
      err.code = 'EMAIL_NOT_VERIFIED';
      throw err;
    }
  };

  const register = async (
    email: string,
    password: string,
    displayName: string,
    role: 'buyer' | 'seller'
  ) => {
    try {
      // Oturum açıksa kapat (çakışmaları önler)
      if (auth.currentUser) await firebaseSignOut(auth);

      // 1) E-posta zaten kayıtlı mı?
      const methods = await fetchSignInMethodsForEmail(auth, email);
      if (methods.length > 0) {
        if (methods.includes('password')) {
          const e: any = new Error('Bu e-posta zaten kayıtlı. Lütfen giriş yapın.');
          e.code = AuthErrorCodes.EMAIL_EXISTS;
          throw e;
        }
        throw new Error(
          `Bu e-posta başka bir sağlayıcıyla kayıtlı (${methods[0]}). O sağlayıcıyla giriş yapın; sonra parola ekleyebilirsiniz.`
        );
      }

      // 2) Oluştur
      const { user: firebaseUser } = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // 3) Profil
      if (displayName) {
        await updateProfile(firebaseUser, { displayName });
      }

      // 4) Users koleksiyonu
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        email,
        displayName: displayName || '',
        role,
        createdAt: serverTimestamp(),
        profile: {},
        phoneVerified: false,
      });

      // 5) Doğrulama e-postası
      const redirectUrl =
        process.env.NODE_ENV === 'development'
          ? 'http://localhost:3000/verify_email'
          : 'https://printpazar.com/verify_email';

      let emailSent = true;
      let emailError: string | undefined;

      try {
        await sendEmailVerification(firebaseUser, {
          url: redirectUrl,
          handleCodeInApp: false,
        });
      } catch (_e) {
        // Burada kullanıcıyı yine döndürüyoruz; verify sayfası tekrar gönderebilir.
        emailSent = false;
        emailError =
          'Doğrulama e-postası gönderilirken bir sorun oluştu. Birazdan tekrar deneyebilirsin.';
      }

      return { user: firebaseUser, emailSent, emailError };
    } catch (err: any) {
      // Mesajı Türkçeleştir
      const msg = mapAuthError(err);
      throw new Error(msg);
    }
  };

  const logout = async () => {
    await firebaseSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
