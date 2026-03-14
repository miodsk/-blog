"use server";

import {RegisterSchema, RegisterInput} from "@/app/auth/register/schema";
// 建议：确保这里的导入名称与你的 lib 文件一致
import {supabaseServerClient} from '@/lib/supabaseServer';

export async function registerUserAction(regData: RegisterInput) {
    // 1. 实例化私有的 supabase client
    const supabase = await supabaseServerClient();

    // 2. 后端校验
    const result = RegisterSchema.safeParse(regData);
    if (!result.success) {
        return {
            success: false,
            fieldErrors: result.error.flatten().fieldErrors
        };
    }

    try {
        // 3. 执行注册
        const {data, error} = await supabase.auth.signUp({
            email: result.data.email,
            password: result.data.password,
            options: {
                data: {fullName: result.data.fullName}
            }
        });

        // 4. 处理 Auth 错误
        if (error) {
            console.log('注册错误', error);
            // 针对邮箱冲突的优化处理
            if (error.message.includes("already registered") || error.status === 422) {
                return {
                    success: false,
                    fieldErrors: {email: ["该邮箱已被注册，请尝试直接登录"]}
                };
            }
            return {success: false, message: error.message};
        }

        const userId = data?.user?.id;
        if (userId) {
            /**
             * 5. 使用 upsert 方案 A
             * 逻辑：如果 profile 表里已有该 id，则尝试更新；如果没有，则插入。
             * 通过 onConflict: 'id' 确保不会产生重复行。
             */
            const {error: profileError} = await supabase
                .from('profile')
                .upsert({
                    id: userId,
                    full_name: result.data.fullName,
                    role: 'user',
                    image: '/ayanami01.jpg',
                    country: "China",
                    biography: "我爱玩原神",
                    job_title: '学生'
                }, {
                    onConflict: 'id'
                });

            if (profileError) {
                console.error("Profile Upsert Failed:", profileError);
                // 这里即使失败，账号其实已经创建了，所以返回 success 但带上提示
                return {
                    success: true,
                    message: "账号创建成功，但资料初始化失败，请进入设置页面完善。"
                };
            }
        }

        return {success: true};
    } catch (e) {
        console.error("Registration Exception:", e);
        return {success: false, message: "服务器内部错误"};
    }
}