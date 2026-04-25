import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '../trpc'

export const ordersRouter = router({
  create: publicProcedure
    .input(z.object({
      tableId: z.string().optional(),
      userId: z.string().optional(),
      type: z.enum(['DINE_IN', 'TAKAWAY', 'PRE_BOOKING']).default('DINE_IN'),
      items: z.array(z.object({
        menuItemId: z.string(),
        quantity: z.number(),
        unitPrice: z.number(),
        notes: z.string().optional(),
      })),
    }))
    .mutation(async ({ input, ctx }) => {
      const totalAmount = input.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
      )
      const order = await ctx.db.order.create({
        data: {
          tableId: input.tableId,
          userId: input.userId,
          type: input.type,
          totalAmount,
          items: {
            create: input.items,
          },
        },
        include: { items: { include: { menuItem: true } } },
      })
      if (input.tableId) {
        await ctx.db.table.update({
          where: { id: input.tableId },
          data: { status: 'OCCUPIED' },
        })
      }
      return order
    }),

  getActive: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.order.findMany({
      where: { status: { notIn: ['COMPLETED', 'CANCELLED'] } },
      include: { table: true, items: { include: { menuItem: true } }, user: true },
      orderBy: { createdAt: 'desc' },
    })
  }),

  getByTable: publicProcedure
    .input(z.object({ tableId: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.db.order.findFirst({
        where: { tableId: input.tableId, status: { notIn: ['COMPLETED', 'CANCELLED'] } },
        include: { items: { include: { menuItem: true } } },
        orderBy: { createdAt: 'desc' },
      })
    }),

  getById: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.db.order.findUnique({
        where: { id: input.id },
        include: { items: { include: { menuItem: true } }, user: true },
      })
    }),

  getByUser: publicProcedure
    .input(z.object({ userId: z.string() }))
    .query(async ({ input, ctx }) => {
      return ctx.db.order.findFirst({
        where: { userId: input.userId, status: { notIn: ['COMPLETED', 'CANCELLED'] } },
        include: { items: { include: { menuItem: true } } },
        orderBy: { createdAt: 'desc' },
      })
    }),

  updateStatus: protectedProcedure
    .input(z.object({
      id: z.string(),
      status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED', 'CANCELLED']),
    }))
    .mutation(async ({ input, ctx }) => {
      const order = await ctx.db.order.update({
        where: { id: input.id },
        data: {
          status: input.status,
          ...(input.status === 'COMPLETED' ? { completedAt: new Date() } : {}),
        },
      })
      if (input.status === 'COMPLETED' && order.tableId) {
        await ctx.db.table.update({
          where: { id: order.tableId },
          data: { status: 'AVAILABLE' },
        })
      }
      return order
    }),

  addItem: protectedProcedure
    .input(z.object({
      orderId: z.string(),
      menuItemId: z.string(),
      quantity: z.number(),
      unitPrice: z.number(),
      notes: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const orderItem = await ctx.db.orderItem.create({
        data: input,
      })
      const items = await ctx.db.orderItem.findMany({
        where: { orderId: input.orderId },
      })
      const totalAmount = items.reduce(
        (sum, item) => sum + item.quantity * item.unitPrice,
        0
      )
      await ctx.db.order.update({
        where: { id: input.orderId },
        data: { totalAmount },
      })
      return orderItem
    }),

  requestBill: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return ctx.db.order.update({
        where: { id: input.id },
        data: { paymentStatus: 'PENDING' },
      })
    }),

  markPaid: protectedProcedure
    .input(z.object({
      id: z.string(),
      paymentMethod: z.enum(['CASH', 'ONLINE']),
    }))
    .mutation(async ({ input, ctx }) => {
      return ctx.db.order.update({
        where: { id: input.id },
        data: { paymentStatus: 'PAID', paymentMethod: input.paymentMethod },
      })
    }),
})