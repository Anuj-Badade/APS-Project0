'use client'

import { useState, useEffect } from 'react'
import { trpc } from '@/components/TRPCProvider'

export default function MenuPage() {
  const [staff, setStaff] = useState<any>(null)
  const [showCategoryModal, setShowCategoryModal] = useState(false)
  const [showItemModal, setShowItemModal] = useState(false)
  const [categoryName, setCategoryName] = useState('')
  const [itemForm, setItemForm] = useState({
    name: '', description: '', price: 0, categoryId: '', preparationTime: 15
  })

  useEffect(() => {
    const s = localStorage.getItem('staff')
    if (s) setStaff(JSON.parse(s))
  }, [])

  const { data: categories, refetch: refetchCategories } = trpc.menu.getCategories.useQuery()
  const { data: menuItems } = trpc.menu.getItems.useQuery()
  const createCategory = trpc.menu.createCategory.useMutation({ onSuccess: () => {
    refetchCategories()
    setShowCategoryModal(false)
    setCategoryName('')
  }})
  const createItem = trpc.menu.createItem.useMutation({ onSuccess: () => {
    setShowItemModal(false)
    setItemForm({ name: '', description: '', price: 0, categoryId: '', preparationTime: 15 })
  }})
  const updateItem = trpc.menu.updateItem.useMutation()
  const deleteItem = trpc.menu.deleteItem.useMutation()

  return (
    <div className="min-h-screen bg-background p-4">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">Menu Management</h1>
        <div className="flex gap-2">
          <button onClick={() => setShowCategoryModal(true)} className="btn-secondary text-sm">
            + Category
          </button>
          <button onClick={() => setShowItemModal(true)} className="btn-primary text-sm">
            + Item
          </button>
        </div>
      </header>

      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">Categories</h2>
        <div className="flex flex-wrap gap-2">
          {categories?.map((cat) => (
            <div key={cat.id} className="bg-surface px-4 py-2 rounded-lg flex items-center gap-2">
              <span>{cat.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Menu Items</h2>
        <div className="grid gap-3">
          {menuItems?.map((item) => (
            <div key={item.id} className="card flex justify-between items-center">
              <div>
                <p className="font-semibold">{item.name}</p>
                <p className="text-sm text-secondary/60">{item.category?.name}</p>
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1 text-sm">
                  <input
                    type="checkbox"
                    checked={item.available}
                    onChange={(e) => updateItem.mutate({ id: item.id, available: e.target.checked })}
                  />
                  Available
                </label>
                <span className="font-bold">${item.price}</span>
                <button
                  onClick={() => deleteItem.mutate({ id: item.id })}
                  className="text-error text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showCategoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-surface p-6 rounded-xl w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4">Add Category</h2>
            <input
              type="text"
              placeholder="Category name"
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <button onClick={() => createCategory.mutate({ name: categoryName })} className="btn-primary w-full">
              Create
            </button>
            <button onClick={() => setShowCategoryModal(false)} className="w-full py-3 mt-2">
              Cancel
            </button>
          </div>
        </div>
      )}

      {showItemModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-auto">
          <div className="bg-surface p-6 rounded-xl w-full max-w-sm my-8">
            <h2 className="text-xl font-bold mb-4">Add Menu Item</h2>
            <input
              type="text"
              placeholder="Item name"
              value={itemForm.name}
              onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <textarea
              placeholder="Description"
              value={itemForm.description}
              onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <input
              type="number"
              placeholder="Price"
              value={itemForm.price}
              onChange={(e) => setItemForm({ ...itemForm, price: parseFloat(e.target.value) })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <select
              value={itemForm.categoryId}
              onChange={(e) => setItemForm({ ...itemForm, categoryId: e.target.value })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            >
              <option value="">Select category</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Prep time (minutes)"
              value={itemForm.preparationTime}
              onChange={(e) => setItemForm({ ...itemForm, preparationTime: parseInt(e.target.value) })}
              className="w-full px-4 py-3 border rounded-lg mb-4"
            />
            <button
              onClick={() => createItem.mutate(itemForm)}
              disabled={!itemForm.name || !itemForm.categoryId}
              className="btn-primary w-full"
            >
              Create
            </button>
            <button onClick={() => setShowItemModal(false)} className="w-full py-3 mt-2">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}