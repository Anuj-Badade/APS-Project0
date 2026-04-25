'use client'

import { Suspense, useState, useEffect } from 'react'
import { trpc } from '@/components/TRPCProvider'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface CartItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
  notes?: string
}

function MenuContent() {
  const searchParams = useSearchParams()
  const tableId = searchParams.get('table')
  
  const [cart, setCart] = useState<CartItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('')
  const [showCart, setShowCart] = useState(false)

  const { data: categories } = trpc.menu.getCategories.useQuery()
  const { data: menuItems } = trpc.menu.getItems.useQuery({ 
    categoryId: selectedCategory || undefined 
  })
  const { data: activeOrder } = trpc.orders.getByTable.useQuery(
    { tableId: tableId! },
    { enabled: !!tableId }
  )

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
      return [...prev, { 
        menuItemId: item.id, 
        name: item.name, 
        price: item.price, 
        quantity: 1 
      }]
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
    if (!tableId || cart.length === 0) return
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    
    await createOrder.mutateAsync({
      tableId,
      userId: user.id,
      type: 'DINE_IN',
      items: cart.map(item => ({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
        unitPrice: item.price,
        notes: item.notes,
      })),
    })
    setCart([])
    setShowCart(false)
    alert('Order placed!')
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <div className="hero-gradient text-white p-4 sticky top-0 z-20 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">🍽️ Menu</h1>
            {tableId && (
              <Link href={`/?table=${tableId}`} className="text-sm text-white/70">
                Table {tableId.split('-')[1]}
              </Link>
            )}
          </div>
          <Link href="/" className="text-sm text-white/70">
            Home
          </Link>
        </div>
      </div>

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
              disabled={createOrder.isPending}
              className="btn-primary w-full mt-4"
            >
              {createOrder.isPending ? 'Placing Order...' : 'Place Order →'}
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

      {activeOrder && (
        <div className="fixed bottom-24 right-4 bg-green-500 text-white px-4 py-2 rounded-xl shadow-lg">
          <Link href={`/order/${activeOrder.id}`} className="flex items-center gap-2">
            <span>✅</span>
            <span className="font-medium">Order {activeOrder.status}</span>
          </Link>
        </div>
      )}
    </div>
  )
}

export default function MenuPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-500">Loading menu...</p>
        </div>
      </div>
    }>
      <MenuContent />
    </Suspense>
  )
}