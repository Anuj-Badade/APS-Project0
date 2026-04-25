'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { trpc } from '@/components/TRPCProvider'

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  PENDING: { color: 'text-amber-600', bg: 'bg-amber-50', label: 'Pending' },
  CONFIRMED: { color: 'text-orange-600', bg: 'bg-orange-50', label: 'Confirmed' },
  PREPARING: { color: 'text-blue-600', bg: 'bg-blue-50', label: 'Preparing' },
  READY: { color: 'text-green-600', bg: 'bg-green-50', label: 'Ready' },
  COMPLETED: { color: 'text-gray-600', bg: 'bg-gray-50', label: 'Completed' },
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

  if (!staff) return null

  return (
    <div className="min-h-screen">
      <header className="hero-gradient text-white p-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Restaurant Dashboard</h1>
            <p className="text-white/80 text-sm">Welcome back, {staff.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-white/80">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
              <p className="font-semibold">{new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('staff')
                router.push('/admin/login')
              }}
              className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="card text-center">
            <div className="text-3xl font-bold text-amber-500">{pendingCount}</div>
            <div className="text-gray-500 text-sm">Pending Orders</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-blue-500">{preparingCount}</div>
            <div className="text-gray-500 text-sm">Preparing</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-green-500">{readyCount}</div>
            <div className="text-gray-500 text-sm">Ready</div>
          </div>
          <div className="card text-center">
            <div className="text-3xl font-bold text-gray-500">{tables?.length || 0}</div>
            <div className="text-gray-500 text-sm">Tables</div>
          </div>
        </div>

        <nav className="flex gap-3 mb-6 overflow-x-auto pb-2">
          <Link href="/admin/dashboard" className="nav-item active">
            Orders
          </Link>
          <Link href="/admin/tables" className="nav-item bg-white text-gray-600 hover:bg-gray-50">
            Tables
          </Link>
          <Link href="/admin/menu" className="nav-item bg-white text-gray-600 hover:bg-gray-50">
            Menu
          </Link>
          <Link href="/admin/staff" className="nav-item bg-white text-gray-600 hover:bg-gray-50">
            Staff
          </Link>
        </nav>

        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <span className="w-2 h-6 bg-primary rounded-full"></span>
          Active Orders
        </h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeOrders?.length === 0 ? (
            <div className="card col-span-full text-center py-12">
              <div className="text-6xl mb-4">🍽️</div>
              <p className="text-gray-500 text-lg">No active orders</p>
              <p className="text-gray-400 text-sm">Orders will appear here when placed</p>
            </div>
          ) : (
            activeOrders?.map((order) => {
              const config = statusConfig[order.status] || statusConfig.PENDING
              return (
                <div key={order.id} className="card card-hover animate-fadeIn">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="font-bold text-lg">#{order.id.slice(-6).toUpperCase()}</span>
                      <p className="text-sm text-gray-500">
                        {order.table ? `Table ${order.table.number}` : order.type}
                      </p>
                    </div>
                    <span className={`status-badge ${config.bg} ${config.color}`}>
                      {config.label}
                    </span>
                  </div>
                  
                  <p className="text-xs text-gray-400 mb-3">
                    {new Date(order.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  
                  <div className="border-t border-b py-3 space-y-2">
                    {order.items?.map((item: any) => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          <span className="font-medium">{item.quantity}x</span> {item.menuItem?.name}
                        </span>
                        <span className="font-medium">${(item.unitPrice * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center mt-4 pt-2">
                    <span className="font-bold text-lg">${order.totalAmount.toFixed(2)}</span>
                    <div className="flex gap-2">
                      {order.status === 'PENDING' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'PREPARING')}
                          className="btn-primary text-sm py-2"
                        >
                          Start
                        </button>
                      )}
                      {order.status === 'PREPARING' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'READY')}
                          className="btn-primary text-sm py-2"
                        >
                          Ready
                        </button>
                      )}
                      {order.status === 'READY' && (
                        <button
                          onClick={() => handleStatusChange(order.id, 'COMPLETED')}
                          className="btn-secondary text-sm py-2"
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}