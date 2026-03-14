"use server";

import {LoginSchema, LoginInput} from "@/app/auth/login/schema";
import {supabaseServerClient as supabaseFunc} from '@/lib/supabaseServer';
import {revalidatePath} from "next/cache";
import {redirect} from "next/navigation";

export async function login(loginInput: LoginInput) {
    // 1. 实例化 Server Client
    const supabase = await supabaseFunc();

    // 2. 使用正确的 LoginSchema 进行校验
    const result = LoginSchema.safeParse(loginInput);
    if (!result.success) {
        return {
            success: false,
            fieldErrors: result.error.flatten().fieldErrors
        };
    }

    try {
        // 3. 调用 Supabase 登录方法
        const {data, error} = await supabase.auth.signInWithPassword({
            email: result.data.email,
            password: result.data.password,
        });

        // 4. 处理错误
        if (error) {
            console.error('登录失败:', error.message);
            // 常见的错误：Invalid login credentials
            return {
                success: false,
                message: "邮箱或密码错误，请检查后重试"
            };
        }

        // 5. 登录成功后的处理
        // 清除缓存并重定向到主页或单词学习页
        revalidatePath('/', 'layout');
    } catch (e) {
        return {success: false, message: "服务器内部错误"};
    }

    // 注意：redirect 必须在 try-catch 块之外调用，否则会被 catch 捕获
    redirect("/dashboard"); // 或者跳转到你的英语学习主页
}