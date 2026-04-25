'use client'

import { useState, useEffect } from 'react'
import { trpc } from '@/components/TRPCProvider'
import Link from 'next/link'

export default function TakeawayPage() {
  const [cart, setCart] = useState<any[]>([])
  const [selectedCategory, setSelectedCategory] = useState('')
  const [showCart, setShowCart] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null)

  useEffect(() => {
    const savedOrderId = localStorage.getItem('takeawayOrderId')
    if (savedOrderId) {
      setCurrentOrderId(savedOrderId)
    }
  }, [])

  const { data: categories } = trpc.menu.getCategories.useQuery()
  const { data: menuItems } = trpc.menu.getItems.useQuery({ 
    categoryId: selectedCategory || undefined 
  })

  const { data: currentOrder, refetch: refetchOrder } = trpc.orders.getById.useQuery(
    { id: currentOrderId! },
    { enabled: !!currentOrderId }
  )

  useEffect(() => {
    if (currentOrderId && currentOrder?.status !== 'COMPLETED') {
      const interval = setInterval(() => refetchOrder(), 3000)
      return () => clearInterval(interval)
    }
  }, [currentOrderId, currentOrder?.status, refetchOrder])

  const createOrder = trpc.orders.create.useMutation()

  const addToCart = (item: any) => {
    setCart(prev => {
      const existing = prev.find(i => i.menuItemId === item.id)
      if (existing) {
        return prev.map(i => 
          i.menuItemId === item.id 
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      }
      return [...prev, { menuItemId: item.id, name: item.name, price: item.price, quantity: 1 }]
    })
  }

  const updateQuantity = (menuItemId: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.menuItemId === menuItemId) {
        const newQty = i.quantity + delta
        return newQty > 0 ? { ...i, quantity: newQty } : i
      }
      return i
    }).filter(i => i.quantity > 0))
  }

  const handlePlaceOrder = async () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const result = await createOrder.mutateAsync({
      type: 'TAKAWAY',
      items: cart.map(item => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        unitPrice: item.price,
      })),
    })
    setCurrentOrderId(result.id)
    localStorage.setItem('takeawayOrderId', result.id)
    setShowCart(false)
    setShowSuccess(true)
    setCart([])
  }

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-700',
    CONFIRMED: 'bg-orange-100 text-orange-700',
    PREPARING: 'bg-blue-100 text-blue-700',
    READY: 'bg-green-100 text-green-700',
    COMPLETED: 'bg-gray-100 text-gray-700',
  }

  const statusText: Record<string, string> = {
    PENDING: 'Order Received',
    CONFIRMED: 'Confirmed',
    PREPARING: 'Preparing',
    READY: 'Ready for Pickup!',
    COMPLETED: 'Completed',
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <div className="hero-gradient text-white p-4 sticky top-0 z-20 shadow-lg">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-sm text-white/70">← Back</Link>
          <h1 className="text-xl font-bold">🥡 Takeaway</h1>
          <div className="w-12" />
        </div>
      </div>

      {currentOrder && currentOrder.status !== 'COMPLETED' ? (
        <div className="p-4">
          <div className="card bg-gradient-to-br from-green-50 to-white border-2 border-green-200">
            <div className="text-center">
              <div className="text-4xl mb-3">
                {currentOrder.status === 'READY' ? '🎉' : currentOrder.status === 'PREPARING' ? '👨‍🍳' : '⏳'}
              </div>
              <p className="font-bold text-lg mb-1">Order #{currentOrder.id.slice(-6).toUpperCase()}</p>
              <p className={`inline-block px-4 py-1 rounded-full font-semibold ${statusColors[currentOrder.status]}`}>
                {statusText[currentOrder.status]}
              </p>
              {currentOrder.status === 'READY' && (
                <div className="mt-3 text-green-600 font-semibold">
                  Please collect your order at the counter!
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}

      <div className="flex gap-2 p-4 overflow-x-auto">
        <button
          onClick={() => setSelectedCategory('')}
          className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
            !selectedCategory ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600'
          }`}
        >
          All
        </button>
        {categories?.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-full whitespace-nowrap transition ${
              selectedCategory === cat.id ? 'bg-primary text-white shadow-md' : 'bg-white text-gray-600'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="p-4 grid gap-4">
        {menuItems?.map((item) => (
          <div key={item.id} className="card flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl flex items-center justify-center text-2xl">
              🍴
            </div>
            <div className="flex-1">
              <h3 className="font-semibold">{item.name}</h3>
              {item.description && (
                <p className="text-sm text-gray-500">{item.description}</p>
              )}
              <p className="text-primary font-bold mt-1">${item.price.toFixed(2)}</p>
            </div>
            <button
              onClick={() => addToCart(item)}
              className="btn-primary px-4 py-2"
            >
              Add
            </button>
          </div>
        ))}
      </div>

      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg p-4 z-30">
          <button
            onClick={() => setShowCart(true)}
            className="btn-primary w-full flex justify-between items-center"
          >
            <div className="flex items-center gap-2">
              <span className="bg-white/20 px-2 py-1 rounded-lg text-sm">Items: {cart.reduce((s, i) => s + i.quantity, 0)}</span>
              <span>View Cart</span>
            </div>
            <span className="font-bold">${total.toFixed(2)}</span>
          </button>
        </div>
      )}

      {showCart && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50">
          <div className="bg-white w-full max-h-[80vh] overflow-auto rounded-t-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold">Your Order</h2>
              <button onClick={() => setShowCart(false)} className="text-gray-400">✕</button>
            </div>
            
            <div className="space-y-3 mb-6">
              {cart.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center py-2 border-b">
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">${item.price.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => updateQuantity(item.menuItemId, -1)}
                      className="w-8 h-8 bg-gray-100 rounded-full font-bold"
                    >
                      -
                    </button>
                    <span className="font-bold w-6 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.menuItemId, 1)}
                      className="w-8 h-8 bg-primary text-white rounded-full font-bold"
                    >
                      +
                    </button>
                  </div>
                  <p className="font-bold ml-4 w-20 text-right">${(item.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between items-center py-4 border-t">
              <span className="text-xl font-bold">Total</span>
              <span className="text-xl font-bold text-primary">${total.toFixed(2)}</span>
            </div>
            
            <button
              onClick={handlePlaceOrder}
              disabled={createOrder.isPending || cart.length === 0}
              className="btn-primary w-full mt-4"
            >
              {createOrder.isPending ? 'Placing Order...' : 'Order for Pickup →'}
            </button>
            
            <button
              onClick={() => setShowCart(false)}
              className="w-full py-3 mt-3 text-gray-500"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {showSuccess && currentOrderId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="card text-center p-8">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-xl font-bold mb-2">Order Placed!</h2>
            <p className="text-gray-500 mb-2">Order #{currentOrderId.slice(-6).toUpperCase()}</p>
            <p className="text-gray-400 text-sm mb-6">We'll notify you when ready</p>
            <button
              onClick={() => setShowSuccess(false)}
              className="btn-primary"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}