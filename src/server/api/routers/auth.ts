import { z } from 'zod'
import { router, publicProcedure, protectedProcedure } from '../trpc'
import bcrypt from 'bcryptjs'

export const authRouter = router({
  sendOTP: publicProcedure
    .input(z.object({ phone: z.string() }))
    .mutation(async ({ input }) => {
      return { success: true, message: 'OTP sent (simulated)' }
    }),

  verifyOTP: publicProcedure
    .input(z.object({ phone: z.string(), code: z.string() }))
    .mutation(async ({ input, ctx }) => {
      let user = await ctx.db.user.findUnique({ where: { phone: input.phone } })
      if (!user) {
        user = await ctx.db.user.create({ data: { phone: input.phone } })
      }
      return { success: true, user }
    }),

  login: publicProcedure
    .input(z.object({ email: z.string(), password: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const employee = await ctx.db.employee.findUnique({
        where: { email: input.email },
      })
      if (!employee || !employee.active) {
        throw new Error('Invalid credentials')
      }
      const valid = await bcrypt.compare(input.password, employee.password)
      if (!valid) {
        throw new Error('Invalid credentials')
      }
      // Return success with employee data (no password)
      return { 
        success: true, 
        employee: { 
          id: employee.id,
          email: employee.email,
          name: employee.name,
          role: employee.role,
          active: employee.active
        } 
      }
    }),

  registerStaff: protectedProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(6),
      name: z.string(),
      role: z.enum(['ADMIN', 'MANAGER', 'SERVER', 'KITCHEN']),
    }))
    .mutation(async ({ input, ctx }) => {
      const hashed = await bcrypt.hash(input.password, 10)
      const employee = await ctx.db.employee.create({
        data: { ...input, password: hashed },
      })
      return { ...employee, password: undefined }
    }),
})