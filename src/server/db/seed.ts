import { db } from './index'
import bcrypt from 'bcryptjs'

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  // Create or update admin
  const admin = await db.employee.findUnique({ where: { email: 'admin@restaurant.com' } })
  if (!admin) {
    await db.employee.create({
      data: {
        email: 'admin@restaurant.com',
        password: hashedPassword,
        name: 'Admin',
        role: 'ADMIN',
      },
    })
  }

  // Create categories if not exist
  const appetizer = await db.category.findFirst({ where: { name: 'Appetizers' } })
  const mainCourse = await db.category.findFirst({ where: { name: 'Main Course' } })
  const drinks = await db.category.findFirst({ where: { name: 'Drinks' } })

  const cat1 = appetizer || await db.category.create({ data: { name: 'Appetizers', displayOrder: 1 } })
  const cat2 = mainCourse || await db.category.create({ data: { name: 'Main Course', displayOrder: 2 } })
  const cat3 = drinks || await db.category.create({ data: { name: 'Drinks', displayOrder: 3 } })

  // Create menu items
  const menuItems = [
    { name: 'Spring Rolls', description: 'Crispy vegetable rolls', price: 5.99, categoryId: cat1.id, preparationTime: 10 },
    { name: 'Garlic Bread', description: 'Toasted with garlic butter', price: 3.99, categoryId: cat1.id, preparationTime: 8 },
    { name: 'Grilled Chicken', description: 'With seasonal vegetables', price: 12.99, categoryId: cat2.id, preparationTime: 20 },
    { name: 'Pasta Carbonara', description: 'Creamy pasta with bacon', price: 11.99, categoryId: cat2.id, preparationTime: 15 },
    { name: 'Fish & Chips', description: 'Beer battered fish', price: 13.99, categoryId: cat2.id, preparationTime: 18 },
    { name: 'Fresh Lemonade', description: 'Homemade', price: 2.99, categoryId: cat3.id, preparationTime: 5 },
    { name: 'Cola', description: 'Soft drink', price: 1.99, categoryId: cat3.id, preparationTime: 2 },
  ]

  for (const item of menuItems) {
    const exists = await db.menuItem.findFirst({ 
      where: { name: item.name } 
    })
    if (!exists) {
      await db.menuItem.create({ data: item })
    }
  }

  // Create tables
  const tables = [
    { number: 1, capacity: 2, qrCode: 'TABLE-1-A1B2C', status: 'AVAILABLE' },
    { number: 2, capacity: 4, qrCode: 'TABLE-2-D3E4F', status: 'AVAILABLE' },
    { number: 3, capacity: 4, qrCode: 'TABLE-3-G5H6I', status: 'AVAILABLE' },
    { number: 4, capacity: 6, qrCode: 'TABLE-4-J7K8L', status: 'AVAILABLE' },
    { number: 5, capacity: 8, qrCode: 'TABLE-5-M9N0O', status: 'AVAILABLE' },
  ]

  for (const table of tables) {
    const exists = await db.table.findUnique({ where: { number: table.number } })
    if (!exists) {
      await db.table.create({ data: table })
    }
  }

  console.log('Database seeded!')
  console.log('Admin login: admin@restaurant.com / admin123')
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())