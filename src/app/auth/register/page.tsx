"use client";
import {useState, useEffect} from "react";

import {useRouter} from "next/navigation"
import React from 'react';
import Link from 'next/link';
import {Toaster, toast} from 'sonner'
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {RegisterSchema, RegisterInput} from "./schema";
import {registerUserAction} from '@/app/actions/register'
import {handleServerErrors} from "@/lib/utils";

export default function Page() {
    const {register, handleSubmit, setError, formState: {errors, isSubmitting, isValid},} = useForm<RegisterInput>({
        resolver: zodResolver(RegisterSchema),
        mode: "onTouched",
    });
    const router = useRouter();
    const onSubmit = async (data: RegisterInput) => {
        const res = await registerUserAction(data)
        if (res.success) {
            toast.success("注册成功! 请检查你的邮箱以验证账号。");
            // 可选：延迟跳转到登录页
            // setTimeout(() => router.push('/auth/login'), 2000);
        } else {
            // 如果后端返回了具体的字段错误
            if (res.fieldErrors) {
                handleServerErrors(res, setError);
            } else {
                // 如果是全局错误（比如服务器挂了）
                toast.error(res.message || "未知错误");
            }
            return;
        }
    };
    return (
        <div
            className="min-h-screen bg-transparent flex items-center justify-center p-4 selection:bg-zinc-500 selection:text-white">
            <section className="w-full max-w-[420px] lg:max-w-[600px]">
                <Toaster richColors position="top-center"/>
                {/* 卡片容器 */}
                <div
                    className="bg-transparent p-10 rounded-[28px] border border-zinc-800 shadow-2xl transition-all duration-500">

                    {/* 头部文案 */}
                    <div className="mb-10 text-center">
                        <h1 className="text-3xl font-bold text-white tracking-tight transition-all">
                            注册
                        </h1>
                        <p className="text-zinc-500 mt-3 text-sm">
                            加入浪白马,开启你的创作之旅
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
                        {/* 用户名字段 */}
                        <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                            <label
                                className="text-xs font-medium text-zinc-400 ml-1 uppercase tracking-wider">Full
                                Name</label>
                            <div
                                className="flex items-center h-12 px-4 border border-zinc-800 rounded-xl transition-all focus-within:border-white focus-within:ring-1 focus-within:ring-white/20 bg-black/50">
                                <i className="ri-user-line text-zinc-600 text-lg"></i>
                                <input
                                    type="text"
                                    {...register("fullName")}
                                    placeholder="你的昵称"
                                    className="ml-3 w-full bg-transparent border-none outline-none text-white placeholder:text-zinc-700 text-sm"
                                />
                            </div>
                            {errors.fullName && (
                                <span className="text-red-500 text-xs ml-1">{errors.fullName.message}</span>
                            )}
                        </div>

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
                            <label
                                className="text-xs font-medium text-zinc-400 ml-1 uppercase tracking-wider">Password</label>
                            <div
                                className="flex items-center h-12 px-4 border border-zinc-800 rounded-xl transition-all focus-within:border-white focus-within:ring-1 focus-within:ring-white/20 bg-black/50">
                                <i className="ri-lock-line text-zinc-600 text-lg"></i>
                                <input
                                    type="password"
                                    {...register('password')}
                                    placeholder="••••••••"
                                    className="ml-3 w-full bg-transparent border-none outline-none text-white placeholder:text-zinc-700 text-sm"
                                />
                            </div>
                            {errors.password && (
                                <span className="text-red-500 text-xs ml-1">{errors.password.message}</span>
                            )}
                        </div>

                        {/* 确认密码字段 */}
                        <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-2 duration-500">
                            <label className="text-xs font-medium text-zinc-400 ml-1 uppercase tracking-wider">Confirm
                                Password</label>
                            <div
                                className="flex items-center h-12 px-4 border border-zinc-800 rounded-xl transition-all focus-within:border-white focus-within:ring-1 focus-within:ring-white/20 bg-black/50">
                                <i className="ri-shield-check-line text-zinc-600 text-lg"></i>
                                <input
                                    type="password"
                                    {...register('confirmPassword')}
                                    placeholder="••••••••"
                                    className="ml-3 w-full bg-transparent border-none outline-none text-white placeholder:text-zinc-700 text-sm"
                                />
                            </div>
                            {errors.confirmPassword && (
                                <span className="text-red-500 text-xs ml-1">{errors.confirmPassword.message}</span>
                            )}
                        </div>

                        {/* 注册按钮 */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-4 group flex items-center justify-center w-full px-5 py-4 rounded-xl bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(255,255,255,0.1)] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? (
                                <i className="ri-loader-4-line animate-spin text-xl"></i>
                            ) : (
                                <>
                                    注 册
                                    <i className="ri-user-add-line ms-2 text-zinc-400 group-hover:text-black transition-colors"></i>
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
                        已有账号?
                        <Link
                            href="/auth/login"
                            className="text-white font-bold hover:underline cursor-pointer ml-1 transition-all"
                        >
                            返回登录
                        </Link>
                    </p>
                </div>
            </section>
        </div>
    );
}
