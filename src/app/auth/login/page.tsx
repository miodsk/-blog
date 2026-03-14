"use client";

import React from 'react';
import Link from 'next/link';
import {toast} from 'sonner'
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {LoginSchema, LoginInput} from "./schema";
import {login} from '@/app/actions/login'
import {handleServerErrors} from "@/lib/utils";

export default function Page() {
    const {register, handleSubmit, setError, formState: {errors, isSubmitting},} = useForm<LoginInput>({
        resolver: zodResolver(LoginSchema),
        mode: "onTouched",
    });
    let num = 0
    const [count, setCount] = React.useState(0)
    const handleClick = () => {
        setCount(count + 1)
        num = count;
    };
    const onSubmit = async (data: LoginInput) => {
        const res = await login(data);
        if (res?.success === false) {
            if (res.fieldErrors) {
                handleServerErrors(res, setError);
            } else {
                toast.error(res.message || "登录失败");
            }
            return;
        } else {
            toast.success("登录成功，正在跳转...");
        }
        // 登录成功会由 server action 自动 redirect
    };

    return (
        <div
            className="min-h-screen bg-transparent flex items-center justify-center p-4 selection:bg-zinc-500 selection:text-white">
            <section className="w-full max-w-[420px] lg:max-w-[600px]">
                {/* 卡片容器 */}
                <div
                    className="bg-transparent p-10 rounded-[28px] border border-zinc-800 shadow-2xl transition-all duration-500">

                    {/* 头部文案 */}
                    <div className="mb-10 text-center">
                        <h1 className="text-3xl font-bold text-white tracking-tight transition-all">
                            登录
                        </h1>
                        <p className="text-zinc-500 mt-3 text-sm">
                            欢迎来到浪白马博客
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                        {/* Email 字段 */}
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-medium text-zinc-400 ml-1 uppercase tracking-wider">Email
                                Address</label>
                            <div
                                className="flex items-center h-12 px-4 border border-zinc-800 rounded-xl transition-all focus-within:border-white focus-within:ring-1 focus-within:ring-white/20 bg-black/50">
                                <svg xmlns="http://www.w3.org/2000/svg" width={18} viewBox="0 0 32 32" height={18}
                                     className="text-zinc-600 fill-current">
                                    <path
                                        d="m30.853 13.87a15 15 0 0 0 -29.729 4.082 15.1 15.1 0 0 0 12.876 12.918 15.6 15.6 0 0 0 2.016.13 14.85 14.85 0 0 0 7.715-2.145 1 1 0 1 0 -1.031-1.711 13.007 13.007 0 1 1 5.458-6.529 2.149 2.149 0 0 1 -4.158-.759v-10.856a1 1 0 0 0 -2 0v1.726a8 8 0 1 0 .2 10.325 4.135 4.135 0 0 0 7.83.274 15.2 15.2 0 0 0 .823-7.455zm-14.853 8.13a6 6 0 1 1 6-6 6.006 6.006 0 0 1 -6 6z"/>
                                </svg>
                                <input
                                    type="email"
                                    {...register("email")}
                                    placeholder="name@example.com"
                                    className="ml-3 w-full bg-transparent border-none outline-none text-white placeholder:text-zinc-700 text-sm"
                                />
                            </div>
                            {errors.email && (
                                <span className="text-red-500 text-xs ml-1">{errors.email.message}</span>
                            )}
                        </div>

                        {/* Password 字段 */}
                        <div className="flex flex-col gap-2">
                            <div className="flex justify-between items-center px-1">
                                <label
                                    className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Password</label>
                                <span
                                    className="text-xs text-zinc-500 hover:text-white cursor-pointer transition-colors">忘记密码?</span>
                            </div>
                            <div
                                className="flex items-center h-12 px-4 border border-zinc-800 rounded-xl transition-all focus-within:border-white focus-within:ring-1 focus-within:ring-white/20 bg-black/50">
                                <i className="ri-lock-line text-zinc-600 text-lg"></i>
                                <input
                                    type="password"
                                    {...register("password")}
                                    placeholder="••••••••"
                                    className="ml-3 w-full bg-transparent border-none outline-none text-white placeholder:text-zinc-700 text-sm"
                                />
                            </div>
                            {errors.password && (
                                <span className="text-red-500 text-xs ml-1">{errors.password.message}</span>
                            )}
                        </div>

                        {/* 登录按钮 */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-4 group flex items-center justify-center w-full px-5 py-4 rounded-xl bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(255,255,255,0.1)] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <i className="ri-loader-4-line animate-spin text-xl"></i>
                            ) : (
                                <>
                                    登 录
                                    <i className="ri-login-box-line ms-2 text-zinc-400 group-hover:text-black transition-colors"></i>
                                </>
                            )}
                        </button>
                    </form>

                    {/* 分隔线 */}
                    <div className="relative my-10 text-center">
                        <span
                            className="relative z-10 bg-[#0f0f0f] px-4 text-[10px] text-zinc-600 uppercase tracking-[0.2em]">或者通过</span>
                        <div className="absolute top-1/2 left-0 w-full h-[1px] bg-zinc-800"></div>
                    </div>

                    {/* 社交登录 */}
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            className="flex items-center justify-center gap-2 h-12 border border-zinc-800 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all">
                            <img src="https://www.google.com/favicon.ico"
                                 className="w-3.5 h-3.5 grayscale brightness-200" alt="Google"/>
                            GOOGLE
                        </button>
                        <button
                            className="flex items-center justify-center gap-2 h-12 border border-zinc-800 rounded-xl text-xs font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all">
                            <i className="ri-apple-fill text-base"></i>
                            APPLE
                        </button>
                    </div>

                    {/* 底部切换链接 */}
                    <p className="mt-10 text-center text-xs text-zinc-600">
                        没有账号?
                        <Link
                            href="/auth/register"
                            className="text-white font-bold hover:underline cursor-pointer ml-1 transition-all"
                        >
                            立即加入
                        </Link>
                    </p>
                </div>
            </section>
        </div>
    );
}
