'use client'

import {useState, useEffect, useCallback, Suspense} from 'react'
import {useParams} from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import {supabaseClient} from '@/lib/supabaseClient'
import {useAuth} from '@/context/AuthContext'
import {Category} from '@/app/components'
import type {ArticleWithRelations, Comment, Like, Bookmark} from '@/types'

function formatDate(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    })
}

function ArticleContent() {
    const params = useParams()
    const slug = params.slug as string
    const {user, profile} = useAuth()

    const [article, setArticle] = useState<ArticleWithRelations | null>(null)
    const [comments, setComments] = useState<Comment[]>([])
    const [likes, setLikes] = useState<Like[]>([])
    const [bookmarks, setBookmarks] = useState<Bookmark[]>([])
    const [commentText, setCommentText] = useState('')
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [hasLiked, setHasLiked] = useState(false)
    const [hasBookmarked, setHasBookmarked] = useState(false)

    // 获取文章
    const fetchArticle = useCallback(async () => {
        const {data, error} = await supabaseClient
            .from('article')
            .select('*, profile:profile_id(full_name, image), category:category_id(title, slug, thumbnail)')
            .eq('slug', slug)
            .single()

        if (!error && data) {
            setArticle(data as unknown as ArticleWithRelations)
            return data.id as number
        }
        return null
    }, [slug])

    // 获取评论
    const fetchComments = useCallback(async (articleId: number) => {
        const {data} = await supabaseClient
            .from('comment')
            .select('*, profile:profile_id(full_name, image)')
            .eq('article_id', articleId)
            .order('date_created', {ascending: false})

        if (data) setComments(data as Comment[])
    }, [])

    // 获取点赞
    const fetchLikes = useCallback(async (articleId: number) => {
        const {data} = await supabaseClient
            .from('like')
            .select('*')
            .eq('article_id', articleId)

        if (data) {
            setLikes(data as Like[])
            if (user) {
                setHasLiked(data.some((l) => l.profile_id === user.id))
            }
        }
    }, [user])

    // 获取收藏
    const fetchBookmarks = useCallback(async (articleId: number) => {
        const {data} = await supabaseClient
            .from('bookmark')
            .select('*')
            .eq('article_id', articleId)

        if (data) {
            setBookmarks(data as Bookmark[])
            if (user) {
                setHasBookmarked(data.some((b) => b.profile_id === user.id))
            }
        }
    }, [user])

    // 增加浏览量
    const incrementViews = useCallback(async (articleId: number, currentViews: number) => {
        await supabaseClient
            .from('article')
            .update({views: currentViews + 1})
            .eq('id', articleId)
    }, [])

    // 初始化加载
    useEffect(() => {
        if (!slug) return

        const init = async () => {
            setLoading(true)
            const articleId = await fetchArticle()
            if (articleId) {
                await Promise.all([
                    fetchComments(articleId),
                    fetchLikes(articleId),
                    fetchBookmarks(articleId),
                ])
            }
            setLoading(false)
        }
        init()
    }, [slug, fetchArticle, fetchComments, fetchLikes, fetchBookmarks])

    // 浏览量单独处理，只在文章加载后执行一次
    useEffect(() => {
        if (article) {
            incrementViews(article.id, article.views)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [article?.id])

    // 切换点赞
    const toggleLike = async () => {
        if (!user || !article) return

        if (hasLiked) {
            await supabaseClient
                .from('like')
                .delete()
                .eq('profile_id', user.id)
                .eq('article_id', article.id)
        } else {
            await supabaseClient
                .from('like')
                .insert({profile_id: user.id, article_id: article.id})
        }
        await fetchLikes(article.id)
    }

    // 切换收藏
    const toggleBookmark = async () => {
        if (!user || !article) return

        if (hasBookmarked) {
            await supabaseClient
                .from('bookmark')
                .delete()
                .eq('profile_id', user.id)
                .eq('article_id', article.id)
        } else {
            await supabaseClient
                .from('bookmark')
                .insert({profile_id: user.id, article_id: article.id})
        }
        await fetchBookmarks(article.id)
    }

    // 提交评论
    const submitComment = async () => {
        if (!user || !profile || !article || !commentText.trim()) return

        setSubmitting(true)
        await supabaseClient
            .from('comment')
            .insert({
                profile_id: user.id,
                article_id: article.id,
                comment: commentText.trim(),
            })

        setCommentText('')
        await fetchComments(article.id)
        setSubmitting(false)
    }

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

    if (!article) {
        return (
            <div className={'flex items-center justify-center min-h-[60vh]'}>
                <p className={'text-gray-500'}>文章未找到</p>
            </div>
        )
    }

    return (
        <div>
            <section className={'lg:px-33 px-5 my-20 z-10 relative'}>
                {/* Banner */}
                <div className={'relative w-full h-120'}>
                    <Image
                        width={1200}
                        height={480}
                        src={article.thumbnail || '/images/banners/asuka02.jpg'}
                        alt={article.title}
                        unoptimized
                        className={'w-full object-cover absolute grayscale h-120 rounded-2xl'}
                    />
                    <div className={'w-full h-120 absolute bg-[#000000c3] rounded-2xl'}/>
                    <h1 className={'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white text-4xl leading-[4rem] font-semibold text-center px-4'}>
                        {article.title}
                    </h1>
                </div>

                {/* 操作栏 */}
                <div className={'flex items-center gap-3 mt-10 flex-wrap'}>
                    <button
                        onClick={toggleLike}
                        className={`p-2 px-4 rounded-lg transition-colors ${hasLiked ? 'bg-pink-600' : 'bg-indigo-500 hover:bg-indigo-600'}`}
                    >
                        <i className={hasLiked ? 'ri-thumb-up-fill' : 'ri-thumb-up-line'}></i>
                        <span className={'ml-1'}>{likes.length}</span>
                    </button>
                    <button
                        onClick={toggleBookmark}
                        className={`p-2 px-4 rounded-lg transition-colors ${hasBookmarked ? 'bg-yellow-600' : 'bg-indigo-500 hover:bg-indigo-600'}`}
                    >
                        <i className={hasBookmarked ? 'ri-bookmark-fill' : 'ri-bookmark-2-line'}></i>
                    </button>
                    <div className={'bg-indigo-500 px-4 p-2 rounded-lg'}>
                        <i className={'ri-eye-line mr-1'}></i>
                        {article.views} 浏览
                    </div>
                    <div className={'bg-indigo-500 p-2 px-4 rounded-lg'}>
                        <i className={'ri-time-line mr-1'}></i>
                        {article.read_time} 分钟阅读
                    </div>
                    <div className={'bg-indigo-500 p-2 px-4 rounded-lg'}>
                        <i className={'ri-chat-3-line mr-1'}></i>
                        {comments.length} 评论
                    </div>
                </div>

                {/* 主体内容 */}
                <div className={'grid grid-cols-1 lg:grid-cols-[3fr_1fr] gap-10 my-10'}>
                    <div className={'bg-[#07050dd3]/50 p-4 rounded-3xl backdrop-blur-sm mt-10'}>
                        {/* 文章内容 */}
                        <div className={'prose prose-invert max-w-none'}>
                            <div dangerouslySetInnerHTML={{__html: article.content}}/>
                        </div>

                        {/* 作者信息 */}
                        <div className={'mt-16'}>
                            <Link href={`/author/${article.profile_id}`}>
                                <div className={'flex items-center justify-between bg-indigo-800 p-3 rounded-lg group hover:bg-indigo-700 transition-colors'}>
                                    <div className={'flex items-center gap-3'}>
                                        <Image
                                            width={80}
                                            height={80}
                                            src={article.profile?.image || '/ayanami01.jpg'}
                                            alt={article.profile?.full_name || '作者'}
                                            className={'w-20 h-20 rounded-full object-cover'}
                                        />
                                        <div>
                                            <h2 className={'text-2xl font-semibold'}>{article.profile?.full_name || '匿名'}</h2>
                                            <p className={'text-gray-300'}>写于浪白马博客</p>
                                        </div>
                                    </div>
                                    <div className={'text-sm text-gray-300'}>
                                        {formatDate(article.date_created)}
                                    </div>
                                </div>
                            </Link>
                        </div>

                        {/* 评论表单 */}
                        <div className={'mt-16'}>
                            <h2 className={'mb-5 text-2xl'}>写下你的评论</h2>
                            {user ? (
                                <div className={'space-y-5'}>
                                    <div className={'flex items-center gap-3 mb-4'}>
                                        <Image
                                            src={profile?.image || '/ayanami01.jpg'}
                                            alt={'avatar'}
                                            width={40}
                                            height={40}
                                            className={'w-10 h-10 rounded-full object-cover'}
                                        />
                                        <span className={'text-sm text-gray-300'}>{profile?.full_name}</span>
                                    </div>
                                    <textarea
                                        value={commentText}
                                        onChange={(e) => setCommentText(e.target.value)}
                                        className={'border-2 w-full rounded-lg border-[#e1d1ff7a] bg-transparent p-3 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors'}
                                        placeholder={'请输入评论'}
                                        rows={4}
                                    />
                                    <button
                                        onClick={submitComment}
                                        disabled={submitting || !commentText.trim()}
                                        className={'inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 shadow-sm hover:shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed'}
                                    >
                                        {submitting ? '提交中...' : '提交评论'}
                                        <i className={'ri-send-plane-line ms-1 text-slate-400'}></i>
                                    </button>
                                </div>
                            ) : (
                                <div className={'bg-[#07050D] border border-[#110c1f] p-5 rounded-xl text-center'}>
                                    <p className={'text-gray-500'}>
                                        <Link href={'/login'} className={'text-indigo-400 hover:underline'}>登录</Link>
                                        {' '}后即可发表评论
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* 评论列表 */}
                        <div className={'mt-10'}>
                            <h2>{comments.length} 条评论</h2>
                            <div className={'space-y-6 mt-5'}>
                                {comments.map((comment) => (
                                    <div key={comment.id} className={'bg-[#07050D] border border-[#110c1f] p-5 rounded-xl'}>
                                        <div className={'flex items-center gap-3 mb-3'}>
                                            <Image
                                                src={comment.profile?.image || '/ayanami01.jpg'}
                                                className={'w-[2rem] h-[2rem] rounded-full object-cover'}
                                                alt={'avatar'}
                                                width={32}
                                                height={32}
                                            />
                                            <div>
                                                <h3 className={'text-lg font-bold'}>
                                                    {comment.profile?.full_name || '匿名'}
                                                </h3>
                                                <p className={'text-xs text-gray-500'}>
                                                    {formatDate(comment.date_created)}
                                                </p>
                                            </div>
                                        </div>
                                        <p className={'text-sm text-gray-400 mt-3'}>
                                            {comment.comment}
                                        </p>
                                    </div>
                                ))}
                                {comments.length === 0 && (
                                    <p className={'text-gray-600 text-sm'}>暂无评论，来写第一条吧</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* 侧边栏 */}
                    <div>
                        <Category/>
                    </div>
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
            <ArticleContent/>
        </Suspense>
    )
}
