import {z} from "zod";

export const RegisterSchema = z.object({
    fullName: z.string().min(2, "用户名至少需要 2 个字符"),
    email: z.string().email("请输入有效的邮箱地址"),
    password: z.string().min(6, "密码至少需要 6 位"),
    confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
    message: "两次输入的密码不一致",
    path: ["confirmPassword"], // 错误会挂在 confirmPassword 字段上
});

// 导出类型供 TS 使用
export type RegisterInput = z.infer<typeof RegisterSchema>;