import { authRouter } from './routers/auth'
import { tablesRouter } from './routers/tables'
import { menuRouter } from './routers/menu'
import { ordersRouter } from './routers/orders'
import { router } from './trpc'

export const appRouter = router({
  auth: authRouter,
  tables: tablesRouter,
  menu: menuRouter,
  orders: ordersRouter,
})

export type AppRouter = typeof appRouter