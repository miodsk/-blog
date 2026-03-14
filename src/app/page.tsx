'use client'
import {useState, useEffect} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {defaultArticle, defaultAvatar} from './components/images'
import {Category} from '@/app/components';
import {supabaseClient} from '@/lib/supabaseClient';
import type {ArticleWithRelations} from '@/types';

export default function Home() {
    const [hotArticles, setHotArticles] = useState<ArticleWithRelations[]>([]);
    const [popularArticles, setPopularArticles] = useState<ArticleWithRelations[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchArticles = async () => {
            const [hotRes, popRes] = await Promise.all([
                supabaseClient
                    .from('article')
                    .select('*, profile:profile_id(full_name, image), category:category_id(title, slug, thumbnail)')
                    .order('views', {ascending: false})
                    .limit(4),
                supabaseClient
                    .from('article')
                    .select('*, profile:profile_id(full_name, image), category:category_id(title, slug, thumbnail)')
                    .order('date_created', {ascending: false})
                    .limit(4),
            ]);

            if (hotRes.data) setHotArticles(hotRes.data as unknown as ArticleWithRelations[]);
            if (popRes.data) setPopularArticles(popRes.data as unknown as ArticleWithRelations[]);
            setLoading(false);
        };
        fetchArticles();
    }, []);

    const formatDate = (dateStr: string) => {
        const d = new Date(dateStr);
        return d.toLocaleDateString('zh-CN', {month: 'short', day: 'numeric'});
    };

    return (
        <>
            {/* Hero 区域 - 保持静态 */}
            <section className={'grid lg:grid-cols-2 grid-cols-1 gap-7 lg:px-32 px-5 py-5 my-20'}>
                <div
                    className="group relative lg:h-[25rem] md:h-[23rem] sm:h-[20rem] h-[10rem] w-full overflow-hidden rounded-2xl bg-gray-100 shadow-lg transition-all duration-300 hover:shadow-2xl">
                    <div
                        className="absolute inset-0 w-full h-full z-0 transition-transform duration-500 group-hover:scale-110">
                        <Image
                            src={defaultArticle}
                            fill
                            className="object-cover"
                            alt="文章封面"
                        />
                    </div>
                    <div
                        className="absolute inset-0 z-10 bg-gradient-to-t from-slate-900/50 via-black/20 to-transparent"/>
                    <div className="absolute bottom-0 z-20 w-full text-white">
                        <div className="mb-3 flex items-center p-1 gap-2">
                            <span
                                className="flex items-center gap-1 rounded-full bg-blue-500/80 px-3 py-1 text-xs font-medium backdrop-blur-sm">
                                <i className="ri-umbrella-line"></i>
                                LifeStyle
                            </span>
                        </div>
                        <h1 className="mb-4 px-1 line-clamp-1 text-2xl font-bold leading-tight tracking-tight">
                            Asuka
                        </h1>
                        <div
                            className="flex items-center p-1 justify-between border-t border-white/10 pt-4 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                                <Image
                                    src={defaultAvatar}
                                    className="rounded-full border-2 border-white/20"
                                    width={32}
                                    height={32}
                                    alt="作者头像"
                                />
                                <span className="text-sm font-medium text-gray-200">Admin</span>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-300">
                                <span className="flex items-center gap-1">
                                    <i className="ri-calendar-line"></i> 5th May
                                </span>
                                <span className="flex items-center gap-1">
                                    <i className="ri-time-line"></i> 3 min
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-5 lg:h-[25rem] md:h-[20rem] sm:h-[15rem]">
                    {[
                        {tag: 'Collection', title: 'Sakiko Series: 01', img: '/images/category/culture.avif'},
                        {tag: 'Music', title: 'Sakiko Series: 02', img: '/images/category/entertainment.avif'},
                        {tag: 'Art', title: 'Sakiko Series: 03', img: '/images/category/education.avif'},
                        {tag: 'Lifestyle', title: 'Sakiko Series: 04', img: '/images/category/travel.avif'},
                    ].map((item, index) => (
                        <div key={index}
                             className="group relative aspect-square h-full w-full overflow-hidden rounded-2xl shadow-lg bg-gray-200">
                            <div className={'h-full w-full relative'}>
                                <Image
                                    src={item.img}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                                    alt={item.title}
                                />
                            </div>
                            <div
                                className="absolute inset-0 z-10 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-80 group-hover:opacity-100 transition-opacity"/>
                            <div className="absolute bottom-0 z-20 p-4 text-white">
                                <span className="text-[10px] uppercase tracking-widest text-blue-400 font-bold">
                                    {item.tag}
                                </span>
                                <h2 className="text-sm md:text-base font-semibold leading-tight mt-1 line-clamp-1">
                                    {item.title}
                                </h2>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 热门 - Supabase */}
            <section className={"lg:px-32 px-5 lg:my-32 my-10"}>
                <div className="mb-8">
                    <h1 className="text-xl lg:text-5xl font-bold">热门</h1>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {loading ? (
                            <div className="col-span-2 flex items-center justify-center py-20">
                                <i className="ri-loader-4-line animate-spin text-3xl text-zinc-500"></i>
                            </div>
                        ) : hotArticles.length === 0 ? (
                            <div className="col-span-2 text-center py-20 text-zinc-500">暂无文章</div>
                        ) : (
                            hotArticles.map((article) => (
                                <Link href={`/${article.slug}`} key={article.id}>
                                    <div
                                        className="group flex flex-col overflow-hidden rounded-2xl shadow-lg bg-white transition-all duration-300 hover:shadow-2xl border border-gray-100"
                                    >
                                        <div className="relative h-64 w-full overflow-hidden">
                                            <div
                                                className="transition-transform duration-700 group-hover:scale-110 h-full w-full">
                                                <Image
                                                    src={article.thumbnail || defaultArticle}
                                                    fill
                                                    className="object-cover"
                                                    alt={article.title}
                                                />
                                            </div>
                                        </div>
                                        <div className="flex flex-col p-5 bg-white">
                                            <span
                                                className="text-[10px] uppercase tracking-widest text-blue-600 font-bold mb-2 block">
                                                {article.category?.title || '未分类'}
                                            </span>
                                            <h2 className="text-lg md:text-xl font-bold leading-tight line-clamp-1 mb-4 text-gray-900">
                                                {article.title}
                                            </h2>
                                            <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                                                <span className="flex items-center gap-1">
                                                    <i className="ri-time-line"></i> {formatDate(article.date_created)}
                                                </span>
                                                <span>•</span>
                                                <span>{article.read_time || 3} min read</span>
                                            </div>
                                            <div
                                                className="flex bg-gray-50 rounded-full p-2 items-center justify-between gap-2 border border-gray-200">
                                                <div className="flex items-center gap-2">
                                                    <Image
                                                        src={article.profile?.image || defaultAvatar}
                                                        alt="avatar"
                                                        width={32}
                                                        height={32}
                                                        className="rounded-full border border-gray-200"
                                                    />
                                                    <span className="text-sm font-medium text-gray-700">
                                                        {article.profile?.full_name || '匿名'}
                                                    </span>
                                                </div>
                                                <div className="pr-1">
                                                    <i className="ri-arrow-right-circle-line text-2xl text-red-500 transition-transform group-hover:translate-x-1"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                    <div className="h-full max-h-[calc(25rem*2+1.25rem)] overflow-y-auto pr-2 scrollbar-hide">
                        <Category/>
                    </div>
                </div>
            </section>

            {/* 精选 - 保持静态 */}
            <section className={'lg:px-32 px-5 lg:my-32 my-10'}>
                <h1 className="mb-8 text-xl lg:text-5xl font-bold">精选</h1>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 lg:gap-6">
                    {[
                        {tag: 'Collection', title: 'Sakiko Series: 01', img: '/images/category/business.avif'},
                        {tag: 'Music', title: 'Sakiko Series: 02', img: '/images/category/fitness.avif'},
                        {tag: 'Art', title: 'Sakiko Series: 03', img: '/images/category/food.avif'},
                        {tag: 'Lifestyle', title: 'Sakiko Series: 04', img: '/images/category/health.avif'},
                    ].map((item, index) => (
                        <div key={index}
                             className="group relative aspect-square w-full overflow-hidden rounded-2xl shadow-sm bg-gray-200 transition-all duration-300 hover:shadow-xl">
                            <div className="absolute inset-0">
                                <Image
                                    src={item.img}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                                    alt={item.title}
                                />
                            </div>
                            <div
                                className="absolute inset-0 z-10 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90"/>
                            <div className="absolute bottom-0 z-20 p-3 lg:p-5 text-white w-full">
                                <span
                                    className="text-[9px] lg:text-[10px] uppercase tracking-widest text-blue-400 font-bold block mb-1">
                                    {item.tag}
                                </span>
                                <h2 className="text-xs md:text-sm lg:text-base font-bold leading-tight line-clamp-1">
                                    {item.title}
                                </h2>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 流行 - Supabase */}
            <section className={'lg:px-32 px-5 lg:my-32 my-10'}>
                <h1 className="mb-8 text-xl lg:text-5xl font-bold">流行</h1>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {loading ? (
                        <div className="col-span-4 flex items-center justify-center py-20">
                            <i className="ri-loader-4-line animate-spin text-3xl text-zinc-500"></i>
                        </div>
                    ) : popularArticles.length === 0 ? (
                        <div className="col-span-4 text-center py-20 text-zinc-500">暂无文章</div>
                    ) : (
                        popularArticles.map((article) => (
                            <Link href={`/${article.slug}`} key={article.id}>
                                <div
                                    className="group flex flex-col overflow-hidden rounded-xl shadow-sm bg-white transition-all duration-300 hover:shadow-xl border border-gray-100"
                                >
                                    <div className="relative aspect-[16/10] w-full overflow-hidden">
                                        <div
                                            className="transition-transform duration-700 group-hover:scale-110 h-full w-full">
                                            <Image
                                                src={article.thumbnail || defaultArticle}
                                                fill
                                                className="object-cover"
                                                alt={article.title}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex flex-col p-3 bg-white">
                                        <span
                                            className="text-[9px] uppercase tracking-tighter text-blue-600 font-bold mb-1 block">
                                            {article.category?.title || '未分类'}
                                        </span>
                                        <h2 className="text-sm font-bold leading-snug line-clamp-1 mb-2 text-gray-900 group-hover:text-blue-600 transition-colors">
                                            {article.title}
                                        </h2>
                                        <div className="flex items-center gap-2 text-[10px] text-gray-400 mb-3">
                                            <span className="flex items-center gap-1">
                                                <i className="ri-time-line"></i> {formatDate(article.date_created)}
                                            </span>
                                            <span>•</span>
                                            <span>{article.read_time || 3} min</span>
                                        </div>
                                        <div
                                            className="flex bg-gray-50/50 rounded-lg p-1.5 items-center justify-between gap-2 border border-gray-100">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <Image
                                                    src={article.profile?.image || defaultAvatar}
                                                    alt="avatar"
                                                    width={24}
                                                    height={24}
                                                    className="rounded-full border border-gray-200"
                                                />
                                                <span className="text-[11px] font-medium text-gray-600 truncate">
                                                    {article.profile?.full_name || '匿名'}
                                                </span>
                                            </div>
                                            <div className="shrink-0">
                                                <i className="ri-arrow-right-line text-sm text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-red-500"></i>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </section>
        </>
    );
}
