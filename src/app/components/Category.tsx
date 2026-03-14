'use client'
import {useState, useEffect} from "react";
import Image from "next/image";
import Link from "next/link";
import {supabaseClient} from "@/lib/supabaseClient";
import type {Category as CategoryType, ArticleWithRelations} from "@/types";

export default function Category() {
    const [categories, setCategories] = useState<CategoryType[]>([]);
    const [recentArticles, setRecentArticles] = useState<ArticleWithRelations[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            // 并行获取分类和最近文章
            const [catRes, artRes] = await Promise.all([
                supabaseClient.from('category').select('*'),
                supabaseClient
                    .from('article')
                    .select('*, profile:profile_id(full_name, image), category:category_id(title, slug, thumbnail)')
                    .order('date_created', {ascending: false})
                    .limit(5),
            ]);

            if (catRes.data) setCategories(catRes.data as CategoryType[]);
            if (artRes.data) setRecentArticles(artRes.data as unknown as ArticleWithRelations[]);
        };
        fetchData();
    }, []);

    return (
        <div className={'flex flex-col gap-5'}>
            <div>
                <h1 className="text-xl font-bold">分类</h1>
            </div>
            {categories.map((category) => (
                <Link href={`/categories/${category.slug}`} key={category.id}>
                    <div className={'relative w-full h-[3rem] group overflow-hidden rounded-xl'}>
                        <Image
                            className={'object-cover transition-transform duration-500 group-hover:scale-110'}
                            fill
                            src={category.thumbnail}
                            alt={category.title}
                        />
                        <div className={'absolute inset-0 bg-black/40 z-10'}/>
                        <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
                            <h1 className={'text-xl font-bold text-white text-center leading-tight tracking-wide'}>
                                {category.title}
                            </h1>
                        </div>
                    </div>
                </Link>
            ))}

            {/* 最近文章 */}
            <div className="w-full max-w-sm">
                <div className="flex items-center gap-2 mb-4">
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider">最近文章</h2>
                </div>
                <div className="flex flex-col gap-4">
                    {recentArticles.map((article) => (
                        <Link href={`/${article.slug}`} key={article.id}>
                            <div className="group flex items-center gap-3 cursor-pointer">
                                <div className="relative w-20 h-14 shrink-0 overflow-hidden rounded-lg shadow-sm">
                                    <Image
                                        alt={article.title}
                                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                                        fill
                                        src={article.thumbnail || '/images/banners/asuka02.jpg'}
                                    />
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <h3 className="text-sm font-semibold text-white leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
                                        {article.title}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-1 text-[10px] font-medium text-gray-400">
                                        <span className="truncate max-w-15">BY {article.profile?.full_name}</span>
                                        <span className="w-0.5 h-0.5 bg-gray-300 rounded-full"></span>
                                        <span>{article.read_time || 3} MIN READ</span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                    {recentArticles.length === 0 && (
                        <p className="text-xs text-gray-500">暂无文章</p>
                    )}
                </div>
            </div>
        </div>
    );
}
