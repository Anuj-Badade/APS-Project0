import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '../trpc'

export const tablesRouter = router({
  getAll: protectedProcedure.query(async ({ ctx }) => {
    return ctx.db.table.findMany({ orderBy: { number: 'asc' } })
  }),

  getByQR: publicProcedure
    .input(z.object({ qrCode: z.string() }))
    .query(async ({ input, ctx }) => {
      const table = await ctx.db.table.findUnique({
        where: { qrCode: input.qrCode },
      })
      if (!table) throw new Error('Table not found')
      return table
    }),

  create: protectedProcedure
    .input(z.object({
      number: z.number(),
      capacity: z.number().default(4),
      section: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const qrCode = `TABLE-${input.number}-${Date.now().toString(36).toUpperCase()}`
      return ctx.db.table.create({
        data: { ...input, qrCode },
      })
    }),

  update: protectedProcedure
    .input(z.object({
      id: z.string(),
      number: z.number().optional(),
      capacity: z.number().optional(),
      status: z.enum(['AVAILABLE', 'OCCUPIED', 'RESERVED']).optional(),
      section: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...data } = input
      return ctx.db.table.update({ where: { id }, data })
    }),

  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return ctx.db.table.delete({ where: { id: input.id } })
    }),
})