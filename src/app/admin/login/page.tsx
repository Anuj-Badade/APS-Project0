'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/components/TRPCProvider'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  
  const router = useRouter()
  const login = trpc.auth.login.useMutation()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    try {
      const result = await login.mutateAsync({ email, password })
      if (result.success) {
        localStorage.setItem('staff', JSON.stringify(result.employee))
        router.push('/admin/dashboard')
      }
    } catch (err: any) {
      setError('Invalid email or password')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent/10 rounded-full blur-3xl"></div>
      </div>
      
      <div className="card w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-primary to-orange-600 rounded-2xl flex items-center justify-center text-white text-4xl shadow-xl">
            🍽️
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-orange-600 bg-clip-text text-transparent">
            Staff Login
          </h1>
          <p className="text-gray-500 text-sm mt-2">Restaurant Management System</p>
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm mb-6 flex items-center gap-2">
            <span>⚠️</span>
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">📧</span>
              <input
                type="email"
                placeholder="admin@restaurant.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input pl-12"
                required
              />
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔒</span>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input pl-12"
                required
              />
            </div>
          </div>
          
          <button 
            type="submit" 
            disabled={login.isPending}
            className="btn-primary w-full text-lg py-4"
          >
            {login.isPending ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                Signing in...
              </span>
            ) : 'Sign In →'}
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t text-center">
          <a href="/" className="text-primary hover:underline text-sm inline-flex items-center gap-1">
            ← Back to Home
          </a>
        </div>
      </div>
    </div>
  )
}