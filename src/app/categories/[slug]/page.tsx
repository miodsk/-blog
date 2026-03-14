'use client'
import {useState, useEffect, Suspense} from "react";
import Image from "next/image";
import Link from "next/link";
import {useParams} from "next/navigation";
import {supabaseClient} from "@/lib/supabaseClient";
import type {Category, ArticleWithRelations} from "@/types";

function CategoryContent() {
    const {slug} = useParams() as { slug: string };
    const [category, setCategory] = useState<Category | null>(null);
    const [articles, setArticles] = useState<ArticleWithRelations[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            // 先通过 slug 获取分类
            const {data: catData} = await supabaseClient
                .from('category')
                .select('*')
                .eq('slug', slug)
                .single();

            if (!catData) {
                setLoading(false);
                return;
            }
            setCategory(catData as Category);

            // 再获取该分类下的文章
            const {data: artData} = await supabaseClient
                .from('article')
                .select('*, profile:profile_id(full_name, image), category:category_id(title, slug, thumbnail)')
                .eq('category_id', catData.id)
                .order('date_created', {ascending: false});

            if (artData) setArticles(artData as unknown as ArticleWithRelations[]);
            setLoading(false);
        };
        fetchData();
    }, [slug]);

    return (
        <section className="lg:px-33 px-5 lg:my-30 my-10">
            <div className="mb-8 flex flex-col gap-2">
                <p className="text-sm text-gray-500">分类</p>
                <h1 className="text-2xl lg:text-5xl font-bold capitalize">
                    {category?.title || slug}
                </h1>
                <p className="text-gray-500 text-sm">{articles.length} 篇文章</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <i className="ri-loader-4-line animate-spin text-3xl text-zinc-500"></i>
                </div>
            ) : articles.length === 0 ? (
                <div
                    className="rounded-2xl border border-dashed border-gray-200 bg-white p-8 text-center text-gray-500 shadow-sm">
                    暂无该分类的文章，稍后再来看看吧。
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                    {articles.map(article => (
                        <Link href={`/${article.slug}`} key={article.id}>
                            <div
                                className="group flex flex-col overflow-hidden rounded-2xl shadow-md bg-white transition-all duration-300 hover:shadow-xl border border-gray-100"
                            >
                                <div className="relative h-48 w-full overflow-hidden">
                                    <div
                                        className="transition-transform duration-700 group-hover:scale-110 h-full w-full">
                                        <Image
                                            src={article.thumbnail || '/images/banners/asuka02.jpg'}
                                            fill
                                            className="object-cover"
                                            alt={article.title}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col p-4 bg-white">
                                    <span
                                        className="text-[10px] uppercase tracking-widest text-blue-600 font-bold mb-1 block">
                                        {article.category?.title || '未分类'}
                                    </span>
                                    <h2 className="text-base md:text-lg font-bold leading-tight line-clamp-1 mb-2 text-gray-900">
                                        {article.title}
                                    </h2>
                                    <div className="flex items-center gap-3 text-[11px] text-gray-400 mb-3">
                                        <span className="flex items-center gap-1">
                                            <i className="ri-time-line"></i> {new Date(article.date_created).toLocaleDateString('zh-CN')}
                                        </span>
                                        <span>•</span>
                                        <span>{article.read_time || 3} min read</span>
                                    </div>
                                    <div
                                        className="flex bg-gray-50 rounded-xl p-1.5 items-center justify-between gap-2 border border-gray-200">
                                        <div className="flex items-center gap-2">
                                            <Image
                                                src={article.profile?.image || '/ayanami01.jpg'}
                                                alt="avatar"
                                                width={24}
                                                height={24}
                                                className="rounded-full border border-gray-200"
                                            />
                                            <span className="text-xs font-medium text-gray-700">
                                                {article.profile?.full_name || '匿名'}
                                            </span>
                                        </div>
                                        <div className="pr-1 flex items-center">
                                            <i className="ri-arrow-right-line text-lg text-red-500 transition-transform group-hover:translate-x-1"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}

export default function Page() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <i className="ri-loader-4-line animate-spin text-3xl text-zinc-500"></i>
            </div>
        }>
            <CategoryContent/>
        </Suspense>
    );
}
