'use client'

import {useState, useEffect, Suspense} from 'react'
import {useParams} from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {supabaseClient} from '@/lib/supabaseClient'
import type {Profile, ArticleWithRelations} from '@/types'

function AuthorContent() {
    const params = useParams()
    const id = params.id as string

    const [profile, setProfile] = useState<Profile | null>(null)
    const [articles, setArticles] = useState<ArticleWithRelations[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (!id) return

        const fetchAuthor = async () => {
            const [profileRes, articlesRes] = await Promise.all([
                supabaseClient
                    .from('profile')
                    .select('*')
                    .eq('id', id)
                    .single(),
                supabaseClient
                    .from('article')
                    .select('*, profile:profile_id(full_name, image), category:category_id(title, slug, thumbnail)')
                    .eq('profile_id', id)
                    .order('date_created', {ascending: false}),
            ])

            if (profileRes.data) setProfile(profileRes.data as Profile)
            if (articlesRes.data) setArticles(articlesRes.data as unknown as ArticleWithRelations[])
            setLoading(false)
        }
        fetchAuthor()
    }, [id])

    if (loading) {
        return (
            <div className={'flex items-center justify-center min-h-[60vh]'}>
                <div className={'text-gray-400 flex items-center gap-2'}>
                    <i className={'ri-loader-4-line animate-spin text-xl'}></i>
                    加载中...
                </div>
            </div>
        )
    }

    if (!profile) {
        return (
            <div className={'flex items-center justify-center min-h-[60vh]'}>
                <p className={'text-gray-500'}>未找到该作者</p>
            </div>
        )
    }

    return (
        <div>
            <section className={'lg:px-33 px-5 my-20 z-10 relative'}>
                {/* 作者信息卡片 */}
                <div className={'bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl p-8 max-w-4xl mx-auto mb-12'}>
                    <div className={'flex flex-col md:flex-row items-center md:items-start gap-6'}>
                        <div className={'relative w-28 h-28 shrink-0'}>
                            <Image
                                src={profile.image || '/ayanami01.jpg'}
                                alt={profile.full_name}
                                fill
                                className={'rounded-full object-cover border-2 border-[#1a1530]'}
                            />
                        </div>
                        <div className={'flex-1 text-center md:text-left'}>
                            <h1 className={'text-3xl font-bold mb-2'}>{profile.full_name}</h1>
                            {profile.job_title && (
                                <p className={'text-indigo-400 text-sm mb-3'}>{profile.job_title}</p>
                            )}
                            {profile.biography && (
                                <p className={'text-gray-400 leading-relaxed mb-4'}>{profile.biography}</p>
                            )}
                            <div className={'flex items-center gap-4 justify-center md:justify-start text-sm text-gray-500'}>
                                {profile.country && (
                                    <span className={'flex items-center gap-1'}>
                                        <i className={'ri-map-pin-line'}></i>
                                        {profile.country}
                                    </span>
                                )}
                                <span className={'flex items-center gap-1'}>
                                    <i className={'ri-article-line'}></i>
                                    {articles.length} 篇文章
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 作者文章列表 */}
                <div className={'max-w-4xl mx-auto'}>
                    <h2 className={'text-2xl font-bold mb-8'}>
                        <i className={'ri-quill-pen-line text-indigo-400 mr-2'}></i>
                        TA 的文章
                    </h2>

                    {articles.length === 0 ? (
                        <p className={'text-gray-500 text-center py-10'}>该作者暂无文章</p>
                    ) : (
                        <div className={'grid grid-cols-1 md:grid-cols-2 gap-6'}>
                            {articles.map((article) => (
                                <Link href={`/${article.slug}`} key={article.id}>
                                    <div className={'group bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl overflow-hidden hover:border-indigo-500/30 transition-all duration-300'}>
                                        <div className={'relative w-full h-48 overflow-hidden'}>
                                            <Image
                                                src={article.thumbnail || '/images/banners/asuka02.jpg'}
                                                alt={article.title}
                                                fill
                                                className={'object-cover transition-transform duration-500 group-hover:scale-110'}
                                            />
                                            <div className={'absolute inset-0 bg-gradient-to-t from-black/60 to-transparent'}/>
                                            {article.category && (
                                                <span className={'absolute bottom-3 left-3 text-[10px] uppercase tracking-widest text-blue-400 font-bold bg-black/40 backdrop-blur-sm px-2 py-1 rounded-full'}>
                                                    {article.category.title}
                                                </span>
                                            )}
                                        </div>
                                        <div className={'p-5'}>
                                            <h3 className={'text-lg font-semibold mb-2 line-clamp-1 group-hover:text-indigo-400 transition-colors'}>
                                                {article.title}
                                            </h3>
                                            <div className={'flex items-center gap-3 text-xs text-gray-500'}>
                                                <span className={'flex items-center gap-1'}>
                                                    <i className={'ri-calendar-line'}></i>
                                                    {new Date(article.date_created).toLocaleDateString('zh-CN')}
                                                </span>
                                                <span className={'flex items-center gap-1'}>
                                                    <i className={'ri-eye-line'}></i>
                                                    {article.views} 浏览
                                                </span>
                                                <span className={'flex items-center gap-1'}>
                                                    <i className={'ri-time-line'}></i>
                                                    {article.read_time} 分钟
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}

export default function Page() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <i className="ri-loader-4-line animate-spin text-3xl text-zinc-500"></i>
            </div>
        }>
            <AuthorContent/>
        </Suspense>
    )
}
