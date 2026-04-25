import { db } from './index'
import bcrypt from 'bcryptjs'

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10)
  
  await db.employee.create({
    data: {
      email: 'admin@restaurant.com',
      password: hashedPassword,
      name: 'Admin',
      role: 'ADMIN',
    },
  })

  const appetizer = await db.category.create({
    data: { name: 'Appetizers', displayOrder: 1 },
  })

  const mainCourse = await db.category.create({
    data: { name: 'Main Course', displayOrder: 2 },
  })

  const drinks = await db.category.create({
    data: { name: 'Drinks', displayOrder: 3 },
  })

  await db.menuItem.createMany({
    data: [
      { name: 'Spring Rolls', description: 'Crispy vegetable rolls', price: 5.99, categoryId: appetizer.id, preparationTime: 10 },
      { name: 'Garlic Bread', description: 'Toasted with garlic butter', price: 3.99, categoryId: appetizer.id, preparationTime: 8 },
      { name: 'Grilled Chicken', description: 'With seasonal vegetables', price: 12.99, categoryId: mainCourse.id, preparationTime: 20 },
      { name: 'Pasta Carbonara', description: 'Creamy pasta with bacon', price: 11.99, categoryId: mainCourse.id, preparationTime: 15 },
      { name: 'Fish & Chips', description: 'Beer battered fish', price: 13.99, categoryId: mainCourse.id, preparationTime: 18 },
      { name: 'Fresh Lemonade', description: 'Homemade', price: 2.99, categoryId: drinks.id, preparationTime: 5 },
      { name: 'Cola', description: 'Soft drink', price: 1.99, categoryId: drinks.id, preparationTime: 2 },
    ],
  })

  await db.table.createMany({
    data: [
      { number: 1, capacity: 2, qrCode: 'TABLE-1-A1B2C', status: 'AVAILABLE' },
      { number: 2, capacity: 4, qrCode: 'TABLE-2-D3E4F', status: 'AVAILABLE' },
      { number: 3, capacity: 4, qrCode: 'TABLE-3-G5H6I', status: 'AVAILABLE' },
      { number: 4, capacity: 6, qrCode: 'TABLE-4-J7K8L', status: 'AVAILABLE' },
      { number: 5, capacity: 8, qrCode: 'TABLE-5-M9N0O', status: 'AVAILABLE' },
    ],
  })

  console.log('Database seeded!')
  console.log('Admin login: admin@restaurant.com / admin123')
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect())