'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  sendEmailVerification,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User,
  AuthError,
  reload,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/firebase';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Mail, CheckCircle, Clock, RefreshCw, LogOut, AlertCircle } from 'lucide-react';

const COUNTDOWN_DURATION = 60;
const LAST_SENT_KEY = 'verify_email_last_sent_at';

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'verified';

const getErrorMessage = (error: AuthError): string => {
  switch (error.code) {
    case 'auth/requires-recent-login':
      return 'Güvenlik nedeniyle tekrar giriş yapmanız gerekiyor.';
    default:
      return error.message || 'Bir hata oluştu. Lütfen tekrar deneyin.';
  }
};

export default function VerifyEmailPage() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [email, setEmail] = useState('');
  const [timeLeft, setTimeLeft] = useState(0);

  const pollRef = useRef<NodeJS.Timeout | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentUserRef = useRef<User | null>(null);

  const clearTimers = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const handleSignOut = async () => {
    try {
      await firebaseSignOut(auth);
      router.push('/auth/Login');
    } catch {
      setError('Çıkış yapılırken bir hata oluştu.');
    }
  };

  const startCountdown = useCallback((seconds: number) => {
    setTimeLeft(seconds);
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, []);

  const startPollingVerification = useCallback((user: User) => {
    if (pollRef.current) clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      try {
        await reload(user);
        if (user.emailVerified) {
          clearTimers();
          setStatus('verified');
          setSuccess('E-posta adresiniz başarıyla doğrulandı! Yönlendiriliyorsunuz...');
          setTimeout(() => router.push('/'), 2000);
        }
      } catch {
        // sessiz geç
      }
    }, 5000);
  }, [clearTimers, router]);

  const sendVerificationEmailOnce = useCallback(async (user: User) => {
    if (!user || status === 'sending') return;

    setError('');
    setSuccess('');
    setStatus('sending');

    try {
      await sendEmailVerification(user);
      localStorage.setItem(LAST_SENT_KEY, String(Date.now()));
      setStatus('sent');
      setSuccess('Doğrulama e-postası gönderildi. Lütfen gelen kutunuzu kontrol edin.');
      startCountdown(COUNTDOWN_DURATION);
      startPollingVerification(user);
    } catch (e: any) {
      if (e?.code === 'auth/too-many-requests') {
        localStorage.setItem(LAST_SENT_KEY, String(Date.now()));
        setStatus('sent');
        setError('');
        setSuccess('Çok sık istek gönderildi. Lütfen bekleyip tekrar deneyin.');
        startCountdown(COUNTDOWN_DURATION);
        startPollingVerification(user);
        return;
      }
      setStatus('error');
      setError(getErrorMessage(e as AuthError));
    }
  }, [startCountdown, startPollingVerification, status]);

  const handleResendEmail = async () => {
    const user = currentUserRef.current;
    if (!user) {
      setError('Kullanıcı oturumu bulunamadı. Lütfen tekrar giriş yapın.');
      router.push('/auth/Login');
      return;
    }
    if (timeLeft > 0 || status === 'sending') return;
    await sendVerificationEmailOnce(user);
  };

  // LocalStorage’dan süreyi yükle
  useEffect(() => {
    const last = localStorage.getItem(LAST_SENT_KEY);
    if (last) {
      const diffSec = Math.max(0, COUNTDOWN_DURATION - Math.floor((Date.now() - Number(last)) / 1000));
      if (diffSec > 0) {
        setStatus('sent');
        setSuccess('Doğrulama e-postası gönderildi. Lütfen gelen kutunuzu kontrol edin.');
        startCountdown(diffSec);
      }
    }
  }, [startCountdown]);

  // Auth dinleyicisi
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setError('Oturum bulunamadı. Lütfen tekrar giriş yapın.');
        router.push('/auth/Login');
        return;
      }

      currentUserRef.current = user;
      setEmail(user.email || '');

      if (user.emailVerified) {
        setStatus('verified');
        setSuccess('E-posta adresiniz doğrulandı. Yönlendiriliyorsunuz...');
        clearTimers();
        setTimeout(() => router.push('/'), 1000);
        return;
      }

      const last = localStorage.getItem(LAST_SENT_KEY);
      if (!last && status === 'idle') {
        await sendVerificationEmailOnce(user);
      }

      setIsLoading(false);
    });

    return () => {
      unsub();
      clearTimers();
    };
  }, [router, clearTimers, sendVerificationEmailOnce, status]);

  if (isLoading && status === 'idle') {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500" />
      </div>
    );
  }

  const canResend = timeLeft === 0 && (status === 'sent' || status === 'error');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              E-posta Doğrulaması
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!!error && status === 'error' && (
              <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-red-700">
                <AlertCircle className="w-5 h-5 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {!!success && (
              <div className="flex items-start gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-emerald-700">
                <CheckCircle className="w-5 h-5 mt-0.5" />
                <span>{success}</span>
              </div>
            )}

            {status !== 'verified' && (
              <div className="rounded-xl p-4 border" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.06) 0%, rgba(250,204,21,0.08) 100%)', borderColor: 'rgba(59,130,246,0.25)' }}>
                <p className="text-sm text-slate-700">
                  <span className="font-medium">{email}</span> adresine bir doğrulama e-postası gönderdik.
                </p>

                {status === 'sent' && (
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-slate-700">
                      <Clock className="w-4 h-4" />
                      <span>Yeniden göndermek için bekleyin:</span>
                    </div>
                    <span className="font-semibold">{timeLeft}s</span>
                  </div>
                )}
              </div>
            )}

            {status !== 'verified' && (
              <div className="space-y-2">
                <Button onClick={handleResendEmail} disabled={!canResend} className="w-full">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  E-postayı Tekrar Gönder {timeLeft > 0 && `(${timeLeft}s)`}
                </Button>

                <Button variant="outline" onClick={handleSignOut} className="w-full">
                  <LogOut className="w-4 h-4 mr-2" />
                  Çıkış Yap
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
