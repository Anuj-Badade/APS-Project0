import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '../trpc'

export const menuRouter = router({
  getCategories: publicProcedure.query(async ({ ctx }) => {
    return ctx.db.category.findMany({
      where: { active: true },
      orderBy: { displayOrder: 'asc' },
    })
  }),

  getItems: publicProcedure
    .input(z.object({ categoryId: z.string().optional() }).optional())
    .query(async ({ input, ctx }) => {
      const categoryId = input?.categoryId
      return ctx.db.menuItem.findMany({
        where: categoryId
          ? { categoryId, available: true }
          : { available: true },
        include: { category: true },
      })
    }),

  createCategory: protectedProcedure
    .input(z.object({ name: z.string(), displayOrder: z.number().default(0) }))
    .mutation(async ({ input, ctx }) => {
      return ctx.db.category.create({ data: input })
    }),

  createItem: protectedProcedure
    .input(z.object({
      name: z.string(),
      description: z.string().optional(),
      price: z.number(),
      categoryId: z.string(),
      image: z.string().optional(),
      preparationTime: z.number().default(15),
    }))
    .mutation(async ({ input, ctx }) => {
      return ctx.db.menuItem.create({ data: input })
    }),

  updateItem: protectedProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().optional(),
      description: z.string().optional(),
      price: z.number().optional(),
      available: z.boolean().optional(),
      image: z.string().optional(),
      preparationTime: z.number().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const { id, ...data } = input
      return ctx.db.menuItem.update({ where: { id }, data })
    }),

  deleteItem: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      return ctx.db.menuItem.delete({ where: { id: input.id } })
    }),
})