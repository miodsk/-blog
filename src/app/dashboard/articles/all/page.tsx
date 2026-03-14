'use client'
import {defaultAvatar, defaultArticle} from "@/app/components/images";
import Image from "next/image";
import Link from "next/link";
import type {ArticleWithRelations} from "@/types";
import {formatDate} from '@/lib/utils'
import {supabaseClient} from "@/lib/supabaseClient";
import {useAuth} from "@/context/AuthContext";
import {useEffect, useState, useCallback} from "react";

export default function Page() {
    const {user, loading: authLoading} = useAuth();
    const [articles, setArticles] = useState<ArticleWithRelations[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchArticles = useCallback(async () => {
        setLoading(true);
        try {
            const {data, error} = await supabaseClient
                .from('article')
                .select('*, profile:profile_id(full_name, image), category:category_id(title, slug, thumbnail)')
                .order('date_created', {ascending: false});

            if (error) throw error;
            setArticles((data as ArticleWithRelations[]) ?? []);
        } catch (err) {
            console.error('Failed to fetch articles:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!authLoading) {
            fetchArticles();
        }
    }, [authLoading, fetchArticles]);

    const filtered = articles.filter(a =>
        a.title.toLowerCase().includes(search.toLowerCase())
    );

    if (authLoading || loading) {
        return (
            <div className={'lg:px-33 px-5 my-20 flex items-center justify-center min-h-[50vh]'}>
                <div className={'text-gray-400 text-lg'}>加载中...</div>
            </div>
        );
    }

    return (
        <div>
            <section className={'lg:px-33 px-5 my-20 space-y-8'}>
                <div className={'flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4'}>
                    <div>
                        <h1 className={'text-2xl font-bold'}>全部文章</h1>
                        <p className={'text-gray-400 text-sm mt-1'}>共 {filtered.length} 篇文章</p>
                    </div>
                    <div className={'relative w-full lg:w-80'}>
                        <i className={'ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-gray-500'}></i>
                        <input
                            type="text"
                            placeholder="搜索文章标题..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className={'w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#07050D] border border-[#110c1f] text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-purple-600 transition-colors'}
                        />
                    </div>
                </div>

                <div className={'space-y-4'}>
                    {filtered.length === 0 && (
                        <p className={'text-gray-500 text-sm text-center py-10'}>没有找到文章</p>
                    )}
                    {filtered.map((article: ArticleWithRelations) => (
                        <div key={article.id}
                             className={'flex flex-col lg:flex-row gap-5 p-4 rounded-lg bg-[#07050D] border border-[#110c1f] hover:border-[#2a1f4e] transition-colors'}>
                            <Link href={`/${article.slug}`} className={'shrink-0'}>
                                <Image
                                    width={200} height={130}
                                    src={article.thumbnail || defaultArticle}
                                    alt={article.title}
                                    unoptimized
                                    className={'w-full lg:w-50 h-32 object-cover rounded-md'}
                                />
                            </Link>
                            <div className={'flex-1 flex flex-col justify-between min-w-0'}>
                                <div>
                                    <div className={'flex items-center gap-2 mb-2'}>
                                        {article.category && (
                                            <span className={'text-xs px-2 py-0.5 rounded bg-purple-900/50 text-purple-300'}>
                                                {article.category.title}
                                            </span>
                                        )}
                                    </div>
                                    <Link href={`/${article.slug}`}>
                                        <h2 className={'text-lg font-semibold hover:text-purple-400 transition-colors truncate'}>
                                            {article.title}
                                        </h2>
                                    </Link>
                                </div>
                                <div className={'flex flex-col lg:flex-row lg:items-center justify-between gap-3 mt-3'}>
                                    <div className={'flex items-center gap-3'}>
                                        <Image
                                            width={24} height={24}
                                            src={article.profile?.image || defaultAvatar}
                                            alt={article.profile?.full_name ?? '作者'}
                                            unoptimized
                                            className={'w-6 h-6 rounded-full object-cover'}
                                        />
                                        <span className={'text-sm text-gray-400'}>{article.profile?.full_name ?? '匿名'}</span>
                                        <span className={'text-xs text-gray-600'}>·</span>
                                        <span className={'text-xs text-gray-500'}>{formatDate(article.date_created)}</span>
                                    </div>
                                    <div className={'flex items-center gap-4'}>
                                        <span className={'text-xs text-gray-500'}>
                                            <i className={'ri-eye-line me-1'}></i>{article.views}
                                        </span>
                                        <span className={'text-xs text-gray-500'}>
                                            <i className={'ri-time-line me-1'}></i>{article.read_time} 分钟
                                        </span>
                                        {user && article.profile_id === user.id && (
                                            <Link href={`/dashboard/article/manage?id=${article.id}`}
                                                  className={'text-xs px-3 py-1.5 rounded bg-blue-700 hover:bg-blue-600 transition-colors'}>
                                                <i className={'ri-edit-fill me-1'}></i>编辑
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
