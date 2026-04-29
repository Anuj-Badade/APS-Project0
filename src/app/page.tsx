'use client'

import { useState, useEffect } from 'react'
import { trpc } from '@/components/TRPCProvider'
import Link from 'next/link'

export default function Home() {
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState<'phone' | 'code'>('phone')
  const [tableId, setTableId] = useState<string | null>(null)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const t = params.get('table')
    if (t) setTableId(t)
  }, [])

  const sendOTP = trpc.auth.sendOTP.useMutation()
  const verifyOTP = trpc.auth.verifyOTP.useMutation()

  const handleSendOTP = async () => {
    if (!phone) return
    await sendOTP.mutateAsync({ phone })
    setStep('code')
  }

  const handleVerify = async () => {
    if (!phone || !code) return
    const result = await verifyOTP.mutateAsync({ phone, code })
    if (result.success) {
      localStorage.setItem('user', JSON.stringify(result.user))
      if (tableId) {
        window.location.href = `/menu?table=${tableId}`
      } else {
        window.location.href = '/takeaway'
      }
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-accent/10 rounded-full blur-3xl"></div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-8 relative z-10">
        <div className="w-28 h-28 mb-8 bg-gradient-to-br from-primary to-orange-600 rounded-3xl flex items-center justify-center text-6xl shadow-2xl animate-pulse-ring">
          🍽️
        </div>
        
        <h1 className="text-5xl font-black bg-gradient-to-r from-primary to-orange-600 bg-clip-text text-transparent mb-3">
          Restaurant
        </h1>
        <p className="text-gray-500 mb-12 text-lg">Scan QR code to start ordering</p>

        <div className="w-full max-w-md space-y-4">
          <Link 
            href="/takeaway" 
            className="bg-gradient-to-r from-primary to-orange-600 text-white block text-center text-lg py-5 rounded-2xl font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200"
          >
            🥡 Order Takeaway
          </Link>
          
          <button className="bg-gradient-to-r from-secondary to-gray-700 text-white block w-full text-center text-lg py-5 rounded-2xl font-semibold shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2">
            📷 Scan QR Code
          </button>
          
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-gray-50 text-gray-400">Or enter code manually</span>
            </div>
          </div>
          
          <input
            type="text"
            placeholder="Table code (e.g., TABLE-1-A1B2C)"
            className="input text-center text-lg py-4"
            onChange={(e) => {
              if (e.target.value.startsWith('TABLE-')) {
                window.location.href = `/?table=${e.target.value}`
              }
            }}
          />
        </div>

        {tableId && (
          <div className="mt-12 bg-white rounded-2xl shadow-lg p-6 w-full max-w-md">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-xl">✅</span>
              <div>
                <p className="font-semibold">Welcome!</p>
                <p className="text-sm text-gray-500">Table #{tableId.split('-')[1]}</p>
              </div>
            </div>
            {step === 'phone' ? (
              <>
                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input mb-4"
                />
                <button
                  onClick={handleSendOTP}
                  disabled={sendOTP.isPending || !phone}
                  className="btn-primary w-full py-4 text-lg"
                >
                  {sendOTP.isPending ? 'Sending...' : 'Continue →'}
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="input mb-4 text-center text-2xl tracking-widest"
                />
                <button
                  onClick={handleVerify}
                  disabled={verifyOTP.isPending || !code}
                  className="btn-primary w-full py-4 text-lg"
                >
                  {verifyOTP.isPending ? 'Verifying...' : 'Verify →'}
                </button>
              </>
            )}
            <Link href={`/menu?table=${tableId}`} className="block text-center mt-4 text-primary text-sm hover:underline">
              Skip login and order now →
            </Link>
          </div>
        )}
      </div>

      <footer className="text-center py-6 text-sm text-gray-400">
        Powered by Restaurant QR System
      </footer>
    </main>
  )
}