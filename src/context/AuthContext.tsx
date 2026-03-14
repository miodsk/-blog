'use client'
import {createContext, useContext, useState, useEffect, ReactNode} from 'react'
import {supabaseClient as supabase} from '@/lib/supabaseClient'
import {AuthSession, User} from "@supabase/supabase-js"
import {useRouter} from "next/navigation";

// 1. 定义 Profile 表的结构（根据你数据库的实际字段调整）
interface Profile {
    id: string
    full_name?: string
    image?: string
    role?: string
    country?: string
    biography?: string
    job_title?: string
}

// 2. 定义 Context 包含的数据类型
interface AuthContextType {
    user: User | null
    profile: Profile | null
    loading: boolean
}

// 3. 初始化 Context，给定初始值或 undefined
const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({children}: { children: ReactNode }) => {
    // 4. 为 useState 添加泛型
    const [user, setUser] = useState<User | null>(null)
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState<boolean>(true)

    const router = useRouter()
    useEffect(() => {
        const loadUser = async (userId: string) => {
            try {
                const {data, error} = await supabase
                    .from('profile')
                    .select('*')
                    .eq('id', userId)
                    .single()

                if (error) throw error
                if (data) setProfile(data as Profile)
            } catch (error) {
                console.error('Error loading profile:', error)
            }
        }

        const checkUser = async () => {
            const {data: {user}} = await supabase.auth.getUser()
            if (user) {
                setUser(user)
                await loadUser(user.id)
            }
            setLoading(false)
        }

        checkUser()

        const {data: authListener} = supabase.auth.onAuthStateChange(
            async (event, session: AuthSession | null) => {
                const currentUser = session?.user ?? null
                setUser(currentUser)

                if (currentUser) {
                    await loadUser(currentUser.id)
                } else {
                    setProfile(null)
                }
                setLoading(false)
            }
        )

        return () => {
            authListener.subscription.unsubscribe()
        }
    }, [router])

    return (
        // React 19 推荐直接用 <Context value={...}>
        <AuthContext value={{user, profile, loading}}>
            {children}
        </AuthContext>
    )
}

// 5. 增强 Hook，增加类型保护
export const useAuth = () => {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth 必须在 AuthProvider 内部使用')
    }
    return context
}