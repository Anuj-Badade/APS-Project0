'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { trpc } from '@/components/TRPCProvider'
import QRCode from 'qrcode'

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  AVAILABLE: { color: 'text-green-600', bg: 'bg-green-50', label: 'Available' },
  OCCUPIED: { color: 'text-red-600', bg: 'bg-red-50', label: 'Occupied' },
  RESERVED: { color: 'text-amber-600', bg: 'bg-amber-50', label: 'Reserved' },
}

export default function TablesPage() {
  const router = useRouter()
  const [staff, setStaff] = useState<any>(null)
  const [showModal, setShowModal] = useState(false)
  const [newTable, setNewTable] = useState({ number: 1, capacity: 4, section: '' })
  const [qrCodes, setQrCodes] = useState<Record<string, string>>({})

  useEffect(() => {
    const s = localStorage.getItem('staff')
    if (!s) {
      router.push('/admin/login')
    } else {
      setStaff(JSON.parse(s))
    }
  }, [router])

  const { data: tables, refetch } = trpc.tables.getAll.useQuery()
  const createTable = trpc.tables.create.useMutation({ onSuccess: () => refetch() })
  const updateTable = trpc.tables.update.useMutation({ onSuccess: () => refetch() })

  const handleCreate = async () => {
    await createTable.mutateAsync(newTable)
    setShowModal(false)
    setNewTable({ number: newTable.number + 1, capacity: 4, section: '' })
  }

  const generateQR = async (table: any) => {
    const qr = await QRCode.toDataURL(table.qrCode, { width: 200, margin: 2 })
    setQrCodes(prev => ({ ...prev, [table.id]: qr }))
  }

  const copyQRCode = (code: string) => {
    navigator.clipboard.writeText(code)
    alert('Table code copied!')
  }

  const occupiedCount = tables?.filter(t => t.status === 'OCCUPIED').length || 0
  const availableCount = tables?.filter(t => t.status === 'AVAILABLE').length || 0

  if (!staff) return null

  return (
    <div className="min-h-screen">
      <header className="hero-gradient text-white p-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Table Management</h1>
            <p className="text-white/80 text-sm">Manage tables and QR codes</p>
          </div>
          <Link href="/admin/dashboard" className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition">
            ← Back
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="card text-center">
            <div className="text-3xl font-bold text-primary">{tables?.length || 0}</div>
            <div className="text-gray-500 text-sm">Total Tables</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-green-500">{availableCount}</div>
            <div className="text-gray-500 text-sm">Available</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-red-500">{occupiedCount}</div>
            <div className="text-gray-500 text-sm">Occupied</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-amber-500">{tables?.length - occupiedCount - availableCount || 0}</div>
            <div className="text-gray-500 text-sm">Reserved</div>
          </div>
        </div>

        <div className="card mb-6 flex justify-between items-center">
          <h2 className="text-lg font-semibold">All Tables</h2>
          <button onClick={() => setShowModal(true)} className="btn-primary">
            + Add Table
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {tables?.map((table) => {
            const config = statusConfig[table.status] || statusConfig.AVAILABLE
            return (
              <div key={table.id} className="card card-hover text-center relative overflow-hidden">
                <div className={`absolute inset-0 ${config.bg} opacity-30`}></div>
                <div className="relative">
                  <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-white text-3xl font-bold shadow-lg ${table.status === 'AVAILABLE' ? 'bg-gradient-to-br from-green-400 to-green-600' : table.status === 'OCCUPIED' ? 'bg-gradient-to-br from-red-400 to-red-600' : 'bg-gradient-to-br from-amber-400 to-amber-600'}`}>
                    {table.number}
                  </div>
                  <p className="mt-3 font-bold">Table {table.number}</p>
                  <p className="text-sm text-gray-500">{table.capacity} seats</p>
                  {table.section && (
                    <p className="text-xs text-gray-400">{table.section}</p>
                  )}
                  <div className="mt-4 flex justify-center gap-2">
                    <button
                      onClick={() => generateQR(table)}
                      className="bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg text-sm transition"
                    >
                      QR
                    </button>
                    <select
                      value={table.status}
                      onChange={(e) => updateTable.mutate({ id: table.id, status: e.target.value as any })}
                      className="text-sm border rounded-lg px-2 py-1.5"
                    >
                      <option value="AVAILABLE">Free</option>
                      <option value="OCCUPIED">Occupied</option>
                      <option value="RESERVED">Reserved</option>
                    </select>
                  </div>
                  {qrCodes[table.id] && (
                    <div className="mt-4 p-3 bg-white rounded-xl">
                      <img src={qrCodes[table.id]} alt="QR Code" className="mx-auto w-32 h-32" />
                      <p className="text-xs text-gray-400 mt-2 break-all">{table.qrCode}</p>
                      <button
                        onClick={() => copyQRCode(table.qrCode)}
                        className="text-primary text-sm mt-2 hover:underline"
                      >
                        Copy Code
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="card w-full max-w-md">
              <h2 className="text-xl font-bold mb-6">Add New Table</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Table Number</label>
                  <input
                    type="number"
                    value={newTable.number}
                    onChange={(e) => setNewTable({ ...newTable, number: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Capacity (seats)</label>
                  <input
                    type="number"
                    value={newTable.capacity}
                    onChange={(e) => setNewTable({ ...newTable, capacity: parseInt(e.target.value) })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Section (optional)</label>
                  <input
                    type="text"
                    value={newTable.section}
                    onChange={(e) => setNewTable({ ...newTable, section: e.target.value })}
                    placeholder="e.g., Patio, Upstairs"
                    className="input"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={handleCreate} className="btn-primary flex-1">
                  Create Table
                </button>
                <button onClick={() => setShowModal(false)} className="px-6 py-3 text-gray-500">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}