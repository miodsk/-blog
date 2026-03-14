'use client'
import {useState, useEffect, useRef, Suspense} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {useAuth} from "@/context/AuthContext";
import type {Category} from "@/types";
import {useImmerReducer} from 'use-immer'
import {supabaseClient} from "@/lib/supabaseClient";
import {toast} from "sonner";
import Image from "next/image";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
} from "@/components/ui/sheet";
import {
    Menubar,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarShortcut,
    MenubarTrigger,
} from "@/components/ui/menubar";
import {Button} from "@/components/ui/button";

interface ArticleState {
    title: string;
    content: string;
    category_id: number | '';
    thumbnail: string;
    slug: string;
    categories: Category[];
}

type Action =
    | { type: 'setContent'; payload: string }
    | { type: 'setTitle'; payload: string }
    | { type: 'setThumbnail'; payload: string }
    | { type: 'setSlug'; payload: string }
    | { type: 'setCategories'; payload: Category[] }
    | { type: 'reset' }
    | { type: 'setArticle'; payload: ArticleState }
    | { type: 'setCategoryId'; payload: number | '' }

const initialState: ArticleState = {
    title: '',
    content: '',
    category_id: '',
    thumbnail: '',
    slug: '',
    categories: [],
}

function articleReducer(draft: ArticleState, action: Action) {
    switch (action.type) {
        case 'setContent':
            draft.content = action.payload;
            break;
        case 'setTitle':
            draft.title = action.payload;
            // 自动生成 slug
            draft.slug = action.payload.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-').replace(/^-|-$/g, '');
            break;
        case 'setThumbnail':
            draft.thumbnail = action.payload;
            break;
        case 'setSlug':
            draft.slug = action.payload;
            break;
        case 'setCategories':
            draft.categories = action.payload;
            break;
        case 'reset':
            return initialState;
        case 'setArticle':
            return action.payload;
        case 'setCategoryId':
            draft.category_id = action.payload;
            break;
        default:
            break;
    }
}

function ManageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const {user} = useAuth();
    const articleId = searchParams.get("id");
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [loading, setLoading] = useState(false);
    const [loadingArticle, setLoadingArticle] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [showPublishDialog, setShowPublishDialog] = useState(false);
    const [showPreviewSheet, setShowPreviewSheet] = useState(false);
    const [article, dispatch] = useImmerReducer(articleReducer, initialState);

    const isEdit = Boolean(articleId);

    // 1. 获取分类列表 + 文章详情（如果是编辑模式）
    useEffect(() => {
        const fetchData = async () => {
            // 先获取分类
            const {data: catData, error: catError} = await supabaseClient.from('category').select('*');
            if (catError) {
                toast.error('获取分类失败');
                return;
            }
            const categories = (catData as Category[]);
            dispatch({type: 'setCategories', payload: categories});

            // 如果是编辑模式，再获取文章
            if (articleId) {
                setLoadingArticle(true);
                const {data: artData, error: artError} = await supabaseClient
                    .from('article')
                    .select('*')
                    .eq('id', articleId)
                    .single();

                if (artError) {
                    toast.error('加载文章失败');
                } else if (artData) {
                    dispatch({type: 'setArticle', payload: {...initialState, ...artData, categories}});
                }
                setLoadingArticle(false);
            }
        };
        fetchData();
    }, [articleId, dispatch]);

    // 3. 上传缩略图到 Supabase Storage
    const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 校验文件类型和大小
        if (!file.type.startsWith('image/')) {
            toast.error('请选择图片文件');
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error('图片大小不能超过 5MB');
            return;
        }

        setUploading(true);
        const fileExt = file.name.split('.').pop();
        const fileName = `${user?.id}/${Date.now()}.${fileExt}`;

        const {data, error} = await supabaseClient.storage
            .from('thumbnails')
            .upload(fileName, file, {upsert: true});

        if (error) {
            console.log(error);
            toast.error('图片上传失败');
            setUploading(false);
            return;
        }

        // 获取公开 URL
        const {data: urlData} = supabaseClient.storage
            .from('thumbnails')
            .getPublicUrl(data.path);

        dispatch({type: 'setThumbnail', payload: urlData.publicUrl});
        toast.success('图片上传成功');
        setUploading(false);
    };

    // 4. 提交表单（创建或更新）
    const handleSubmit = async () => {
        if (!user) {
            toast.error('请先登录');
            return;
        }
        if (!article.title.trim()) {
            toast.error('请输入文章标题');
            return;
        }
        if (!article.content.trim()) {
            toast.error('请输入文章内容');
            return;
        }
        if (!article.category_id) {
            toast.error('请选择文章分类');
            return;
        }

        setLoading(true);

        const articleData = {
            title: article.title.trim(),
            content: article.content.trim(),
            category_id: article.category_id,
            thumbnail: article.thumbnail,
            profile_id: user.id,
            slug: article.slug || article.title.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g, '-'),
        };

        if (isEdit) {
            const {error} = await supabaseClient
                .from('article')
                .update(articleData)
                .eq('id', articleId);

            if (error) {
                toast.error('更新文章失败');
                setLoading(false);
                return;
            }
            toast.success('文章更新成功');
        } else {
            const {error} = await supabaseClient
                .from('article')
                .insert(articleData);

            if (error) {
                toast.error('发布文章失败');
                setLoading(false);
                return;
            }
            toast.success('文章发布成功');
            dispatch({type: 'reset'});
        }

        setLoading(false);
        setShowPublishDialog(false);
        router.push('/dashboard');
    };

    // 5. 打开发布确认弹窗前的校验
    const handlePublishClick = (e: React.FormEvent) => {
        e.preventDefault();
        if (!article.title.trim()) {
            toast.error('请输入文章标题');
            return;
        }
        if (!article.content.trim()) {
            toast.error('请输入文章内容');
            return;
        }
        if (!article.category_id) {
            toast.error('请选择文章分类');
            return;
        }
        setShowPublishDialog(true);
    };

    // 输入框样式
    const inputClass = "w-full bg-black/50 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder:text-zinc-600 text-sm outline-none transition-all focus:border-white focus:ring-1 focus:ring-white/20";
    const labelClass = "text-xs font-medium text-zinc-400 ml-1 uppercase tracking-wider";

    return (
        <div className="min-h-screen flex items-start justify-center p-4 pt-10">
            <div className="w-full max-w-[720px]">
                {/* Menubar 操作栏 */}
                <Menubar className="mb-6 bg-black/50 border-zinc-800">
                    <MenubarMenu>
                        <MenubarTrigger className="text-zinc-300">
                            <i className="ri-file-text-line mr-1.5"></i>文件
                        </MenubarTrigger>
                        <MenubarContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                            <MenubarItem onClick={() => dispatch({type: 'reset'})}>
                                <i className="ri-file-add-line mr-2 text-zinc-400"></i>新建文章
                                <MenubarShortcut>Ctrl+N</MenubarShortcut>
                            </MenubarItem>
                            <MenubarItem onClick={() => handlePublishClick({
                                preventDefault: () => {
                                }
                            } as React.FormEvent)}>
                                <i className="ri-save-line mr-2 text-zinc-400"></i>{isEdit ? '保存更改' : '发布文章'}
                                <MenubarShortcut>Ctrl+S</MenubarShortcut>
                            </MenubarItem>
                            <MenubarSeparator className="bg-zinc-700"/>
                            <MenubarItem onClick={() => router.back()}>
                                <i className="ri-arrow-left-line mr-2 text-zinc-400"></i>返回
                                <MenubarShortcut>Esc</MenubarShortcut>
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger className="text-zinc-300">
                            <i className="ri-add-line mr-1.5"></i>插入
                        </MenubarTrigger>
                        <MenubarContent className="bg-zinc-900 border-zinc-700 text-zinc-200">
                            <MenubarItem onClick={() => fileInputRef.current?.click()}>
                                <i className="ri-image-add-line mr-2 text-zinc-400"></i>上传缩略图
                            </MenubarItem>
                            <MenubarItem onClick={() => {
                                const timestamp = new Date().toLocaleString('zh-CN');
                                dispatch({
                                    type: 'setContent',
                                    payload: article.content + `\n\n---\n更新于 ${timestamp}\n`
                                });
                            }}>
                                <i className="ri-separator mr-2 text-zinc-400"></i>插入分隔线
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger className="text-zinc-300" onClick={() => setShowPreviewSheet(true)}>
                            <i className="ri-eye-line mr-1.5"></i>预览
                        </MenubarTrigger>
                    </MenubarMenu>
                </Menubar>

                {/* 页面标题 */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white tracking-tight">
                        {isEdit ? '编辑文章' : '创建文章'}
                    </h1>
                    <p className="text-zinc-500 mt-2 text-sm">
                        {isEdit ? '修改文章内容后点击更新' : '填写以下信息发布新文章'}
                    </p>
                </div>

                {loadingArticle ? (
                    <div className="flex items-center justify-center py-20">
                        <i className="ri-loader-4-line animate-spin text-3xl text-zinc-500"></i>
                    </div>
                ) : (
                    <form onSubmit={handlePublishClick} className="space-y-6">
                        {/* 标题 */}
                        <div className="flex flex-col gap-2">
                            <label className={labelClass}>文章标题</label>
                            <input
                                type="text"
                                value={article.title}
                                onChange={(e) => dispatch({type: 'setTitle', payload: e.target.value})}
                                placeholder="输入文章标题"
                                className={inputClass}
                            />
                        </div>

                        {/* 分类选择 */}
                        <div className="flex flex-col gap-2">
                            <label className={labelClass}>文章分类</label>
                            <select
                                value={article.category_id}
                                onChange={(e) => dispatch({
                                    type: 'setCategoryId',
                                    payload: e.target.value ? Number(e.target.value) : ''
                                })}
                                className={inputClass + " appearance-none cursor-pointer"}
                            >
                                <option value="" className="bg-zinc-900">选择分类</option>
                                {article.categories.map((cat: Category) => (
                                    <option key={cat.id} value={cat.id} className="bg-zinc-900">
                                        {cat.title}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* 缩略图上传 */}
                        <div className="flex flex-col gap-2">
                            <label className={labelClass}>缩略图</label>
                            <div className="flex items-start gap-4">
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className="w-40 h-28 rounded-xl border border-dashed border-zinc-700 bg-black/30 flex items-center justify-center cursor-pointer hover:border-zinc-500 transition-colors overflow-hidden"
                                >
                                    {article.thumbnail ? (
                                        <Image
                                            src={article.thumbnail}
                                            alt="缩略图预览"
                                            width={160}
                                            height={112}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="text-center">
                                            {uploading ? (
                                                <i className="ri-loader-4-line animate-spin text-2xl text-zinc-500"></i>
                                            ) : (
                                                <>
                                                    <i className="ri-image-add-line text-2xl text-zinc-600"></i>
                                                    <p className="text-zinc-600 text-xs mt-1">点击上传</p>
                                                </>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    onChange={handleThumbnailUpload}
                                    className="hidden"
                                />
                                {article.thumbnail && (
                                    <div className="flex flex-col gap-2">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="text-xs text-zinc-400 hover:text-white transition-colors"
                                        >
                                            <i className="ri-refresh-line mr-1"></i>替换图片
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => dispatch({type: 'setThumbnail', payload: ''})}
                                            className="text-xs text-zinc-400 hover:text-red-400 transition-colors"
                                        >
                                            <i className="ri-delete-bin-line mr-1"></i>移除图片
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 内容 */}
                        <div className="flex flex-col gap-2">
                            <label className={labelClass}>文章内容</label>
                            <textarea
                                value={article.content}
                                onChange={(e) => dispatch({type: 'setContent', payload: e.target.value})}
                                placeholder="输入文章内容..."
                                rows={14}
                                className={inputClass + " resize-y min-h-[200px]"}
                            />
                        </div>

                        {/* 操作按钮 */}
                        <div className="flex items-center gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={loading || uploading}
                                className="group flex items-center justify-center px-6 py-3 rounded-xl bg-white text-black text-sm font-bold hover:bg-zinc-200 transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(255,255,255,0.1)] disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {loading ? (
                                    <i className="ri-loader-4-line animate-spin text-lg"></i>
                                ) : (
                                    <>
                                        {isEdit ? '更新文章' : '发布文章'}
                                        <i className={`${isEdit ? 'ri-save-line' : 'ri-send-plane-line'} ms-2 text-zinc-400 group-hover:text-black transition-colors`}></i>
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowPreviewSheet(true)}
                                className="px-6 py-3 rounded-xl border border-zinc-800 text-zinc-400 text-sm font-medium hover:text-white hover:border-zinc-600 transition-all"
                            >
                                <i className="ri-eye-line mr-1.5"></i>预览
                            </button>
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="px-6 py-3 rounded-xl border border-zinc-800 text-zinc-400 text-sm font-medium hover:text-white hover:border-zinc-600 transition-all"
                            >
                                取消
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Dialog: 发布确认弹窗 */}
            <Dialog open={showPublishDialog} onOpenChange={setShowPublishDialog}>
                <DialogContent className="bg-zinc-900 border-zinc-700 text-white sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>{isEdit ? '确认更新文章' : '确认发布文章'}</DialogTitle>
                        <DialogDescription className="text-zinc-400">
                            {isEdit ? '更新后文章将立即生效，确定要继续吗？' : '发布后文章将对所有人可见，确定要继续吗？'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3 py-2">
                        <div className="flex items-center gap-2 text-sm">
                            <i className="ri-article-line text-zinc-500"></i>
                            <span className="text-zinc-400">标题：</span>
                            <span className="text-white truncate">{article.title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <i className="ri-folder-line text-zinc-500"></i>
                            <span className="text-zinc-400">分类：</span>
                            <span className="text-white">
                                {article.categories.find(c => c.id === article.category_id)?.title || '未选择'}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <i className="ri-image-line text-zinc-500"></i>
                            <span className="text-zinc-400">缩略图：</span>
                            <span className="text-white">{article.thumbnail ? '已上传' : '无'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <i className="ri-text mr-0 text-zinc-500"></i>
                            <span className="text-zinc-400">字数：</span>
                            <span className="text-white">{article.content.length} 字</span>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setShowPublishDialog(false)}
                            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                        >
                            取消
                        </Button>
                        <Button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="bg-white text-black hover:bg-zinc-200"
                        >
                            {loading ? (
                                <i className="ri-loader-4-line animate-spin"></i>
                            ) : (
                                isEdit ? '确认更新' : '确认发布'
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Sheet: 文章预览面板 */}
            <Sheet open={showPreviewSheet} onOpenChange={setShowPreviewSheet}>
                <SheetContent className="bg-zinc-950 border-zinc-800 overflow-y-auto w-full sm:max-w-lg">
                    <SheetHeader>
                        <SheetTitle className="text-white">文章预览</SheetTitle>
                        <SheetDescription className="text-zinc-500">
                            预览文章发布后的效果
                        </SheetDescription>
                    </SheetHeader>
                    <div className="px-4 pb-6 space-y-6">
                        {/* 预览缩略图 */}
                        {article.thumbnail && (
                            <div className="rounded-xl overflow-hidden">
                                <Image
                                    src={article.thumbnail}
                                    alt="文章缩略图"
                                    width={480}
                                    height={270}
                                    className="w-full h-48 object-cover"
                                />
                            </div>
                        )}
                        {/* 预览分类标签 */}
                        {article.category_id && (
                            <span className="inline-block px-3 py-1 rounded-full bg-zinc-800 text-zinc-300 text-xs">
                                {article.categories.find(c => c.id === article.category_id)?.title || '未知分类'}
                            </span>
                        )}
                        {/* 预览标题 */}
                        <h2 className="text-xl font-bold text-white leading-tight">
                            {article.title || '未填写标题'}
                        </h2>
                        {/* 预览内容 */}
                        <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {article.content || '未填写内容'}
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}

export default function Page() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <i className="ri-loader-4-line animate-spin text-3xl text-zinc-500"></i>
            </div>
        }>
            <ManageContent/>
        </Suspense>
    );
}
