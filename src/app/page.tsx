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

      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
        <div className="w-24 h-24 mb-6 bg-gradient-to-br from-primary to-orange-600 rounded-3xl flex items-center justify-center text-5xl shadow-xl">
          🍽️
        </div>
        
        <h1 className="text-4xl font-bold text-primary mb-2">Restaurant</h1>
        <p className="text-gray-500 mb-12">Scan QR code to order</p>

        <div className="w-full max-w-sm space-y-4">
          <Link 
            href="/takeaway" 
            className="btn-primary block text-center text-lg py-4"
          >
            🥡 Order Takeaway
          </Link>
          
          <button className="btn-secondary block w-full text-center text-lg py-4 flex items-center justify-center gap-2">
            📷 Scan QR Code
          </button>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-gray-50 text-gray-500">Or enter code manually</span>
            </div>
          </div>
          
          <input
            type="text"
            placeholder="Table code (e.g., TABLE-1-A1B2C)"
            className="input text-center"
            onChange={(e) => {
              if (e.target.value.startsWith('TABLE-')) {
                window.location.href = `/?table=${e.target.value}`
              }
            }}
          />
        </div>

        {tableId && (
          <div className="mt-12 card text-center max-w-sm">
            <p className="text-gray-600 mb-4">Welcome! Place your order</p>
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
                  disabled={sendOTP.isPending}
                  className="btn-primary w-full"
                >
                  {sendOTP.isPending ? 'Sending...' : 'Continue'}
                </button>
              </>
            ) : (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="input mb-4"
                />
                <button
                  onClick={handleVerify}
                  disabled={verifyOTP.isPending}
                  className="btn-primary w-full"
                >
                  {verifyOTP.isPending ? 'Verifying...' : 'Verify'}
                </button>
              </>
            )}
            <Link href={`/menu?table=${tableId}`} className="block text-center mt-4 text-primary text-sm hover:underline">
              Skip login and order →
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}