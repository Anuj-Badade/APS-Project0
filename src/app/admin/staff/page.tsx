'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

export default function StaffPage() {
  const [staff, setStaff] = useState<any>(null)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', name: '', role: 'SERVER' })
  const router = useRouter()

  useEffect(() => {
    const s = localStorage.getItem('staff')
    if (!s) {
      router.push('/admin/login')
    } else {
      setStaff(JSON.parse(s))
    }
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const res = await fetch('/api/trpc/auth.registerStaff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (res.ok) {
      setShowModal(false)
      setForm({ email: '', password: '', name: '', role: 'SERVER' })
      alert('Staff added!')
    }
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Staff Management</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          + Add Staff
        </button>
      </header>

      {staff?.role === 'ADMIN' || staff?.role === 'MANAGER' ? (
        <div className="card">
          <p className="text-center text-secondary/50 py-8">
            Staff list coming soon
          </p>
        </div>
      ) : (
        <div className="card">
          <p className="text-center text-secondary/50 py-8">
            Access restricted to managers
          </p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-surface p-6 rounded-xl w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4">Add Staff</h2>
            <input
              type="text"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <input
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            >
              <option value="SERVER">Server</option>
              <option value="KITCHEN">Kitchen</option>
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
            <button onClick={handleSubmit} className="btn-primary w-full">
              Add Staff
            </button>
            <button onClick={() => setShowModal(false)} className="w-full py-3 mt-2">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}