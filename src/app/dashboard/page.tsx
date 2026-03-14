'use client'
import {defaultAvatar, defaultArticle} from "@/app/components/images";
import Image from "next/image";
import Link from "next/link";
import type {Article, Notification, Stat, Comment} from "@/types";
import {formatDate} from '@/lib/utils'
import {supabaseClient} from "@/lib/supabaseClient";
import {useAuth} from "@/context/AuthContext";
import {useEffect, useState, useCallback} from "react";

const ICON_CONFIG: Record<string, { icon: string; color: string }> = {
    like: {
        icon: 'ri-heart-fill',
        color: '#ff4d4f'
    },
    comment: {
        icon: 'ri-chat-3-line',
        color: '#1890ff'
    },
    system: {
        icon: 'ri-notification-badge-line',
        color: '#faad14'
    }
};

export default function Page() {
    const {user, loading: authLoading} = useAuth();
    const [stats, setStats] = useState<Stat[]>([]);
    const [articles, setArticles] = useState<Article[]>([]);
    const [comments, setComments] = useState<Comment[]>([]);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchData = useCallback(async () => {
        if (!user) return;
        setLoading(true);

        try {
            // Fetch user's articles
            const {data: userArticles} = await supabaseClient
                .from('article')
                .select('*')
                .eq('profile_id', user.id)
                .order('date_created', {ascending: false});

            const articleList = userArticles ?? [];
            setArticles(articleList);

            const articleIds = articleList.map((a: Article) => a.id);

            // Fetch stats in parallel
            const [commentsRes, likesRes, notifsRes] = await Promise.all([
                articleIds.length > 0
                    ? supabaseClient
                        .from('comment')
                        .select('id', {count: 'exact', head: true})
                        .in('article_id', articleIds)
                    : Promise.resolve({count: 0}),
                articleIds.length > 0
                    ? supabaseClient
                        .from('like')
                        .select('id', {count: 'exact', head: true})
                        .in('article_id', articleIds)
                    : Promise.resolve({count: 0}),
                supabaseClient
                    .from('notification')
                    .select('id', {count: 'exact', head: true})
                    .eq('receiver_id', user.id)
                    .eq('is_read', false),
            ]);

            const totalViews = articleList.reduce((sum: number, a: Article) => sum + (a.views ?? 0), 0);
            const commentCount = commentsRes.count ?? 0;
            const likeCount = likesRes.count ?? 0;
            const notifCount = notifsRes.count ?? 0;

            setStats([
                {title: "浏览量", value: totalViews, icon: "ri-eye-line", text: "text-blue-600", bg: "bg-blue-50"},
                {title: "点赞", value: likeCount, icon: "ri-heart-3-line", text: "text-rose-600", bg: "bg-rose-50"},
                {title: "评论", value: commentCount, icon: "ri-chat-3-line", text: "text-amber-600", bg: "bg-amber-50"},
                {title: "文章", value: articleList.length, icon: "ri-article-line", text: "text-emerald-600", bg: "bg-emerald-50"},
                {title: "通知", value: notifCount, icon: "ri-notification-4-line", text: "text-yellow-600", bg: "bg-yellow-200"},
            ]);

            // Fetch recent comments on user's articles
            if (articleIds.length > 0) {
                const {data: recentComments} = await supabaseClient
                    .from('comment')
                    .select('*, profile:profile_id(full_name, image)')
                    .in('article_id', articleIds)
                    .order('date_created', {ascending: false})
                    .limit(20);
                setComments(recentComments ?? []);
            }

            // Fetch notifications
            const {data: notifData} = await supabaseClient
                .from('notification')
                .select('*')
                .eq('receiver_id', user.id)
                .order('date_created', {ascending: false})
                .limit(20);
            setNotifications(notifData ?? []);

        } catch (err) {
            console.error('Failed to fetch dashboard data:', err);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!authLoading && user) {
            fetchData();
        }
        if (!authLoading && !user) {
            setLoading(false);
        }
    }, [authLoading, user, fetchData]);

    const handleDelete = async (articleId: number) => {
        if (!confirm('确定要删除这篇文章吗？')) return;
        const {error} = await supabaseClient
            .from('article')
            .delete()
            .eq('id', articleId);
        if (error) {
            alert('删除失败: ' + error.message);
            return;
        }
        setArticles(prev => prev.filter(a => a.id !== articleId));
        setStats(prev => prev.map(s =>
            s.title === '文章' ? {...s, value: s.value - 1} : s
        ));
    };

    if (authLoading || loading) {
        return (
            <div className={'lg:px-33 px-5 my-20 flex items-center justify-center min-h-[50vh]'}>
                <div className={'text-gray-400 text-lg'}>加载中...</div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className={'lg:px-33 px-5 my-20 flex items-center justify-center min-h-[50vh]'}>
                <div className={'text-gray-400 text-lg'}>请先登录</div>
            </div>
        );
    }

    return <div>
        <section className={'lg:px-33 px-5 my-20 space-y-10'}>
            <div className={'grid grid-cols-1 lg:grid-cols-5 gap-4'}>
                {stats.map((stat: Stat, index: number) => (
                    <div key={index}
                         className={'p-5 rounded-lg flex items-center bg-[#07050D]/50 gap-6 border border-[#110c1f]'}>
                        <i className={`${stat.icon} ${stat.bg} text-3xl rounded-lg p-1 ${stat.text}`}></i>
                        <div className={''}>
                            <h2 className={'font-bold'}>{stat.value}</h2>
                            <p className={'text-md text-gray-300'}>{stat.title}</p>
                        </div>
                    </div>
                ))}
            </div>
            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-4'}>
                <div className={'p-5 rounded-lg  bg-[#07050D] border border-[#011oc1f] space-y-8'}>
                    <div className={'space-y-1 mb-10'}>
                        <h2>我的文章</h2>
                        <p>所有文章</p>
                    </div>
                    <div className={'overflow-y-scroll max-h-160 scrollbar-hide'}>
                        {articles.length === 0 && (
                            <p className={'text-gray-500 text-sm'}>暂无文章</p>
                        )}
                        {articles.map((article: Article) => (
                            <div key={article.id}
                                 className={'border border-[#110c1f] py-5 me-2  flex flex-col items-center gap-4'}>
                                <div className={'flex  gap-4 items-center'}>
                                    <Image width={100} height={100}
                                           src={article.thumbnail || defaultArticle}
                                           alt={'avatar'} unoptimized
                                           className={'w-30 h-20 object-cover rounded-md '}></Image>
                                    <div className={'space-y-2'}>
                                        <p className={'text-md'}>{article.title}</p>
                                        <div className={'flex gap-4'}>
                                            <p className={'text-xs text-gray-500'}><i
                                                className={'ri-calendar-2-line me-1'}></i>{formatDate(article.date_created)}
                                            </p>
                                            <p className={'text-xs text-gray-500'}><i
                                                className={'ri-eye-fill'}></i>{article.views}</p>
                                        </div>
                                    </div>

                                </div>
                                <div className={'flex w-full justify-end mt-3 gap-3'}>
                                    <Link href={`/${article.slug}`}
                                          className={'h-10 w-10 rounded-md flex items-center justify-center bg-green-700'}>
                                        <i className={'ri-eye-2-fill'}></i>
                                    </Link>
                                    <Link href={`/dashboard/article/manage?id=${article.id}`}
                                          className={'h-10 w-10 rounded-md flex items-center justify-center bg-blue-700'}>
                                        <i className={'ri-edit-fill'}></i>
                                    </Link>
                                    <button
                                        onClick={() => handleDelete(article.id)}
                                        className={'h-10 w-10 rounded-md flex items-center justify-center bg-red-700'}>
                                        <i className="ri-delete-bin-line"></i>
                                    </button>
                                </div>

                            </div>

                        ))}
                    </div>

                </div>
                <div className={'p-5 rounded-lg  bg-[#07050D] border border-[#011oc1f] space-y-8'}>
                    <div className={'space-y-1 mb-10'}>
                        <h2>评论</h2>
                        <p>最近的评论</p>
                    </div>
                    <div className={'overflow-y-scroll max-h-160 scrollbar-hide'}>
                        {comments.length === 0 && (
                            <p className={'text-gray-500 text-sm'}>暂无评论</p>
                        )}
                        {comments.map((comment: Comment) => (
                            <div key={comment.id} className={'flex gap-4 items-center border-b border-[#110c1f] py-5'}>
                                <Image alt={'avatar'} width={100} height={100}
                                       className={'rounded-full object-cover w-10 h-10 '}
                                       src={comment.profile?.image || defaultAvatar}
                                       unoptimized></Image>
                                <div className={'space-y-2'}>
                                    <p className={'text-sm text-gray-200'}>{comment.comment}</p>
                                    <p className={'text-sm text-gray-500'}>{comment.profile?.full_name ?? '匿名'}</p>
                                </div>
                            </div>
                        ))}
                    </div>

                </div>
                <div className={'p-5 rounded-lg  bg-[#07050D] border border-[#011oc1f] space-y-8'}>
                    <div className={'space-y-1 mb-10'}>
                        <h2>消息</h2>
                        <p>未读消息</p>
                    </div>
                    <div className={'overflow-y-scroll max-h-160 scrollbar-hide'}>
                        {notifications.length === 0 && (
                            <p className={'text-gray-500 text-sm'}>暂无消息</p>
                        )}
                        {notifications.map((notif: Notification) => {
                            const config = ICON_CONFIG[notif.type] || ICON_CONFIG.system;

                            return (
                                <div key={notif.id}
                                     className={'flex items-center gap-6 border-b  border-[#110c1f] py-5'}>
                                    <i className={`${config.icon} text-3xl p-3 rounded-lg ${notif.type === 'comment' ? 'text-purple-500 bg-purple-100' : 'text-red-600 bg-red-100'}`}></i>
                                    <div className={'space-x-2'}>
                                        <h2>{notif.type.charAt(0).toUpperCase() + notif.type.slice(1)}</h2>
                                        <p className={'text-xs text-gray-500'}>{notif.message}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                </div>
            </div>
        </section>

    </div>;
}
