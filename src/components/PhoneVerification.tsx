// src/components/PhoneVerification.tsx
import { useState } from 'react'
import { auth, db } from '@/lib/firebase/firebase'
// en üstte şu importları EKLE
import {
    PhoneAuthProvider,
    signInWithCredential,
    RecaptchaVerifier,
    signInWithPhoneNumber,
} from 'firebase/auth'

import { doc, updateDoc } from 'firebase/firestore'

export default function PhoneVerification() {
    const [phone, setPhone] = useState('')
    const [code, setCode] = useState('')
    const [verificationId, setVerificationId] = useState('')
    const [step, setStep] = useState<'start' | 'code' | 'done'>('start')
    const [loading, setLoading] = useState(false)

    const sendCode = async () => {
        setLoading(true)
        try {
            const recaptcha = new RecaptchaVerifier(auth, 'recaptcha-container', {
                size: 'invisible',
            })

            const result = await signInWithPhoneNumber(auth, phone, recaptcha)
            setVerificationId(result.verificationId)
            setStep('code')
        } catch (err) {
            alert('Telefon numarası gönderilemedi.')
            console.error(err)
        }
        setLoading(false)
    }

    const verifyCode = async () => {
        setLoading(true)
        try {
            const credential = PhoneAuthProvider.credential(verificationId, code)
            await signInWithCredential(auth, credential)

            if (auth.currentUser) {
                await updateDoc(doc(db, 'users', auth.currentUser.uid), {
                    phoneVerified: true,
                })
                setStep('done')
            }
        } catch (err) {
            alert('Kod doğrulanamadı.')
            console.error(err)
        }
        setLoading(false)
    }

    return (
        <div className="space-y-4">
            {step === 'start' && (
                <>
                    <input
                        type="tel"
                        placeholder="+90 5XX XXX XXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="border p-2 rounded w-full"
                    />
                    <button
                        onClick={sendCode}
                        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                        disabled={loading || !phone}
                    >
                        {loading ? 'Gönderiliyor...' : 'SMS Gönder'}
                    </button>
                </>
            )}

            {step === 'code' && (
                <>
                    <input
                        type="text"
                        placeholder="Gelen kod"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="border p-2 rounded w-full"
                    />
                    <button
                        onClick={verifyCode}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                        disabled={loading || !code}
                    >
                        {loading ? 'Doğrulanıyor...' : 'Kodu Doğrula'}
                    </button>
                </>
            )}

            {step === 'done' && (
                <p className="text-green-600 font-semibold">✅ Telefon numarası doğrulandı!</p>
            )}

            <div id="recaptcha-container"></div>
        </div>
    )
}
