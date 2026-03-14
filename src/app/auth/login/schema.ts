import {z} from "zod";

export const LoginSchema = z.object({
    email: z.string().email("请输入有效的邮箱地址"),
    password: z.string().min(6, "密码至少需要 6 位"),
})

// 导出类型供 TS 使用
export type LoginInput = z.infer<typeof LoginSchema>;