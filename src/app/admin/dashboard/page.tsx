'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { trpc } from '@/components/TRPCProvider'

const statusConfig: Record<string, { color: string; bg: string; label: string; icon: string }> = {
  PENDING: { color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending', icon: '⏳' },
  CONFIRMED: { color: 'text-orange-600', bg: 'bg-orange-50', label: 'Confirmed', icon: '✅' },
  PREPARING: { color: 'text-blue-600', bg: 'bg-blue-50', label: 'Preparing', icon: '👨‍🍳' },
  READY: { color: 'text-green-600', bg: 'bg-green-50', label: 'Ready', icon: '🎉' },
  COMPLETED: { color: 'text-gray-600', bg: 'bg-gray-50', label: 'Completed', icon: '✔️' },
}

export default function Dashboard() {
  const router = useRouter()
  const [staff, setStaff] = useState<any>(null)

  useEffect(() => {
    const s = localStorage.getItem('staff')
    if (!s) {
      router.push('/admin/login')
    } else {
      setStaff(JSON.parse(s))
    }
  }, [router])

  const { data: tables } = trpc.tables.getAll.useQuery()
  const { data: activeOrders, refetch } = trpc.orders.getActive.useQuery()
  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => refetch()
  })

  const handleStatusChange = async (orderId: string, status: string) => {
    await updateStatus.mutateAsync({ id: orderId, status: status as any })
  }

  const pendingCount = activeOrders?.filter(o => o.status === 'PENDING').length || 0
  const preparingCount = activeOrders?.filter(o => o.status === 'PREPARING').length || 0
  const readyCount = activeOrders?.filter(o => o.status === 'READY').length || 0
  const totalRevenue = activeOrders?.reduce((sum, o) => sum + o.totalAmount, 0) || 0

  if (!staff) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <header className="bg-gradient-to-r from-primary to-orange-600 text-white p-6 shadow-xl">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">🍽️</span>
              <h1 className="text-2xl font-bold">Restaurant Dashboard</h1>
            </div>
            <p className="text-white/80">Welcome back, <span className="font-semibold">{staff.name}</span></p>
          </div>
          <div className="text-right">
            <p className="text-white/60 text-xs uppercase tracking-wide">Today</p>
            <p className="font-semibold">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>
            <p className="text-sm text-white/80">
              {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl shadow-md p-5 border border-gray-100 hover:shadow-lg transition">
            <div className="text-3xl mb-2">📋</div>
            <div className="text-3xl font-bold text-amber-500">{pendingCount}</div>
            <div className="text-gray-500 text-sm">Pending Orders</div>
          </div>
          <div className="bg-white rounded-2xl shadow-md p-5 border border-gray-100 hover:shadow-lg transition">
            <div className="text-3xl mb-2">👨‍🍳</div>
            <div className="text-3xl font-bold text-blue-500">{preparingCount}</div>
            <div className="text-gray-500 text-sm">Preparing</div>
          </div>
          <div className="bg-white rounded-2xl shadow-md p-5 border border-gray-100 hover:shadow-lg transition">
            <div className="text-3xl mb-2">🎉</div>
            <div className="text-3xl font-bold text-green-500">{readyCount}</div>
            <div className="text-gray-500 text-sm">Ready</div>
          </div>
          <div className="bg-white rounded-2xl shadow-md p-5 border border-gray-100 hover:shadow-lg transition">
            <div className="text-3xl mb-2">💰</div>
            <div className="text-3xl font-bold text-primary">${totalRevenue.toFixed(0)}</div>
            <div className="text-gray-500 text-sm">Active Revenue</div>
          </div>
        </div>

        <nav className="flex gap-3 mb-8 overflow-x-auto pb-2">
          <Link href="/admin/dashboard" className="nav-item active">
            <span>📋</span> Orders
          </Link>
          <Link href="/admin/tables" className="nav-item bg-white text-gray-600 hover:bg-gray-50 shadow-sm">
            <span>🪑</span> Tables
          </Link>
          <Link href="/admin/menu" className="nav-item bg-white text-gray-600 hover:bg-gray-50 shadow-sm">
            <span>🍴</span> Menu
          </Link>
          <Link href="/admin/staff" className="nav-item bg-white text-gray-600 hover:bg-gray-50 shadow-sm">
            <span>👥</span> Staff
          </Link>
        </nav>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-8 bg-primary rounded-full"></div>
          <h2 className="text-2xl font-bold">Active Orders</h2>
          <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-semibold">
            {activeOrders?.length || 0} orders
          </span>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {activeOrders?.length === 0 ? (
            <div className="col-span-full bg-white rounded-2xl shadow-md p-12 text-center">
              <div className="text-6xl mb-4">🍽️</div>
              <p className="text-gray-400 text-lg font-medium">No active orders</p>
              <p className="text-gray-400 text-sm mt-1">Orders will appear here when placed</p>
            </div>
          ) : (
            activeOrders?.map((order) => {
              const config = statusConfig[order.status] || statusConfig.PENDING
              return (
                <div key={order.id} className="bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden">
                  <div className={`h-1 ${order.status === 'PENDING' ? 'bg-amber-400' : order.status === 'PREPARING' ? 'bg-blue-400' : 'bg-green-400'}`}></div>
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg">#{order.id.slice(-6).toUpperCase()}</span>
                          {order.table && (
                            <span className="text-sm bg-gray-100 px-2 py-1 rounded">Table {order.table.number}</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${config.bg} ${config.color}`}>
                        {config.icon} {config.label}
                      </span>
                    </div>
                  
                    <div className="border-y py-3 space-y-2 mb-4">
                      {order.items?.map((item: any) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span className="text-gray-600">
                            <span className="font-semibold text-primary">{item.quantity}x</span> {item.menuItem?.name}
                          </span>
                          <span className="font-medium">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  
                    <div className="flex justify-between items-center">
                      <span className="text-xl font-bold text-primary">${order.totalAmount.toFixed(2)}</span>
                      <div className="flex gap-2">
                        {order.status === 'PENDING' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'PREPARING')}
                            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
                          >
                            Start
                          </button>
                        )}
                        {order.status === 'PREPARING' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'READY')}
                            className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
                          >
                            Ready
                          </button>
                        )}
                        {order.status === 'READY' && (
                          <button
                            onClick={() => handleStatusChange(order.id, 'COMPLETED')}
                            className="bg-gray-800 hover:bg-gray-900 text-white px-4 py-2 rounded-xl text-sm font-semibold transition"
                          >
                            Complete
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      <div className="fixed bottom-8 right-8">
        <button
          onClick={() => {
            localStorage.removeItem('staff')
            router.push('/admin/login')
          }}
          className="bg-white shadow-xl rounded-xl px-5 py-3 flex items-center gap-2 hover:shadow-2xl transition text-gray-600"
        >
          🚪 Logout
        </button>
      </div>
    </div>
  )
}