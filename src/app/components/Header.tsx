'use client'
import Link from 'next/link';
import {
    Dialog,
    DialogContent,
    DialogTrigger,
    DialogClose,
    DialogTitle,
    DialogFooter,
    DialogHeader,
} from "@/components/ui/dialog";
import {useAuth} from "@/context/AuthContext";
import {defaultAvatar, defaultArticle} from '@/app/components/images';
import {Input} from "@/components/ui/input"
import Image from "next/image"
import {useState} from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import {
    Button
} from "@/components/ui/button"
import {
    Menubar,
    MenubarContent,
    MenubarItem,
    MenubarMenu,
    MenubarSeparator,
    MenubarShortcut,
    MenubarSub,
    MenubarSubContent,
    MenubarSubTrigger,
    MenubarTrigger,
} from '@/components/ui/menubar'
import {supabaseClient} from "@/lib/supabaseClient";
import {toast} from "sonner";
import {useRouter} from "next/navigation";

export default function Header() {
    const router = useRouter();
    const {user} = useAuth();
    const [loading, setLoading] = useState(false);
    const handleLogout = async () => {
        setLoading(true)
        try {
            const {error} = await supabaseClient.auth.signOut()
            if (error) {
                toast.error("注销失败")
                setLoading(false)
                return
            }
            toast.success("注销成功")
            router.push('/auth/login')

        } catch (error) {
            toast.error("注销失败");
            setLoading(false)
        }
    }
    console.log('user', user)
    return (
        <div>
            <Image
                src="/topBanner.png"
                width={1920}
                height={1080}
                priority
                className="w-full object-cover -z-1 absolute top-[-50px] [mask-image:_radial-gradient(circle,_black_0%,_transparent_70%)] [-webkit-mask-image:_radial-gradient(circle,_black_0%,_transparent_70%)]"
                alt="topBanner"
            />
            <header
                className="bg-gray-500 flex items-center z-10 justify-between px-4 py-2 my-5 mx-5 lg:mx-33  rounded-full">

                {/* Logo 区域：应用思源宋体和渐变色 */}
                <div className={'flex-1 justify-start'}>
                    <Link href="/" className="transition-transform  hover:scale-105">
                        <h1 className=" font-bold text-xl">
                            主页
                        </h1>
                    </Link>
                </div>
                <Menubar className=" bg-[#0000] flex-1 justify-center text-white border-0 shadow-none hidden lg:flex ">
                    <MenubarMenu>
                        <MenubarTrigger className={'hover:bg-accent  hover:text-accent-foreground duration-500'}>
                            <Link href="/">
                                home
                            </Link>
                        </MenubarTrigger>

                        {/* 弹出层内容美化 */}
                        <MenubarContent>
                            <MenubarItem>
                                <span>Hello</span>
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger>
                            <Link href="/categories">分类</Link>
                        </MenubarTrigger>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger>
                            面板
                        </MenubarTrigger>
                        <MenubarContent>
                            <MenubarItem>
                                <Link href="/dashboard">概述</Link>
                            </MenubarItem>
                            <MenubarItem>
                                <Link href="/dashboard/article/manage">创建文章</Link>
                            </MenubarItem>
                            <MenubarItem>
                                <Link href="/dashboard/articles/all">所有文章</Link>
                            </MenubarItem>
                            <MenubarItem>
                                <Link href="/dashboard/profile">更改个人信息</Link>
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger>
                            页面
                        </MenubarTrigger>
                        <MenubarContent>
                            <MenubarItem>
                                <Link href="/pages/about">关于</Link>
                            </MenubarItem>
                            <MenubarItem>
                                <Link href="/pages/contact">联系我</Link>
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                </Menubar>
                <div className={'flex flex-1 justify-end items-center gap-2'}>
                    <Dialog>
                        <DialogTrigger asChild={true}>
                            <button>
                                <i className={'text-2xl ri-heart-line'}></i>
                            </button>
                        </DialogTrigger>
                        <DialogContent className={'max-w-3xl border-gray-500 text-white bg-[#050510'}>
                            <DialogHeader>
                                <DialogTitle>
                                    收藏夹（3）
                                </DialogTitle>
                            </DialogHeader>
                            <div className={"flex items-center space-x-2 mt-6"}>
                                <div className={'grid flex-1 '}>
                                    <div className={'overflow-y-auto max-h-80 '}>
                                        <div>
                                            <Link href="/">
                                                <div
                                                    className={'flex items-center gap-3 justify-center bg-[#08081a] p-3 rounded-lg'}>
                                                    <Image
                                                        src={defaultArticle}
                                                        width={200}
                                                        height={300}
                                                        alt="文章"
                                                        className="w-2/3 object-cover rounded-lg"
                                                        sizes="(max-width: 768px) 100vw, 300px"
                                                    />
                                                    <div
                                                        className="flex w-full flex-col justify-center flex-1 space-y-2">
                                                        <h3 className="text-white font-medium block text-center">文章标题</h3>

                                                        <div
                                                            className="flex items-center gap-1.5 text-gray-400 w-full ">
                                                            <div className="flex items-center gap-1.5  ">
                                                                <i className="ri-eye-line text-sm leading-5"></i>
                                                                <span className="text-nowrap">123222 Views</span>
                                                            </div>
                                                            <button
                                                                className="self-start text-slate-500 hover:text-red-500 transition-colors">
                                                                <i className="ri-delete-bin-line"></i>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                    <Dialog>
                        <DialogTrigger asChild={true}>
                            <button>
                                <i className={'text-2xl ri-search-line'}></i>
                            </button>
                        </DialogTrigger>
                        <DialogContent className={'max-w-3xl border-gray-500 text-white bg-[#050510'}>
                            <DialogHeader>
                                <DialogTitle>
                                    <Input type={'search'} placeholder={'请输入关键词'}></Input>
                                </DialogTitle>
                            </DialogHeader>
                            <div className={"flex items-center space-x-2 mt-6"}>
                                <div className={'grid flex-1 '}>
                                    <h3>搜索结果:3个</h3>
                                    <div className={'overflow-y-auto max-h-80 '}>
                                        <div>
                                            <Link href="/">
                                                <div
                                                    className={'flex items-center gap-3 justify-center bg-[#08081a] p-3 rounded-lg'}>
                                                    <Image
                                                        src={defaultArticle}
                                                        width={200}
                                                        height={300}
                                                        alt="文章"
                                                        className="w-2/3 object-cover rounded-lg"
                                                        sizes="(max-width: 768px) 100vw, 300px"
                                                    />
                                                    <div
                                                        className="flex w-full flex-col justify-center flex-1 space-y-2">
                                                        <h3 className="text-white font-medium block text-center">文章标题</h3>

                                                        <div
                                                            className="flex items-center gap-1.5 text-gray-400 w-full ">
                                                            <div className="flex items-center gap-1.5  ">
                                                                <i className="ri-eye-line text-sm leading-5"></i>
                                                                <span className="text-nowrap">123222 Views</span>
                                                            </div>
                                                            <button
                                                                className="self-start text-slate-500 hover:text-red-500 transition-colors">
                                                                <i className="ri-delete-bin-line"></i>
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Link>
                                        </div>

                                    </div>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                    {user ? <button
                        onClick={
                            handleLogout
                        }
                        className="hidden lg:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 shadow-sm hover:shadow-md transition-all active:scale-95"
                    >
                        {loading ? '正在注销...' : '注销'}
                        {/*<i className="ri-logout-box-line ms-2 text-slate-400 group-hover:text-white"></i>*/}
                    </button> : <Link
                        href={'/auth/login'}
                        className="hidden lg:inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 shadow-sm hover:shadow-md transition-all active:scale-95"
                    >
                        登录
                        <i className="ri-login-box-line ms-2 text-slate-400 group-hover:text-white"></i>
                    </Link>}
                    <Sheet>
                        <SheetTrigger className={'lg:hidden'}><i
                            className="ri-bar-chart-horizontal-line"></i></SheetTrigger>
                        <SheetContent className={'bg-[#070500] border-[#110c1f]'}>
                            <SheetHeader>
                                <SheetTitle className={'text-white'}>菜单</SheetTitle>
                            </SheetHeader>
                            <ul className={'ms-2 space-y-7'}>
                                <li className={'flex items-center gap-2'}>
                                    <i className="ri-home-3-line"></i>
                                    <Link href="/">
                                        主页
                                    </Link>
                                </li>
                                <li className={'flex items-center gap-2'}>
                                    <i className="ri-article-line"></i>
                                    <Link href="/dashboard/articles">
                                        文章
                                    </Link>
                                </li>
                                <li className={'flex items-center gap-2'}>
                                    <i className="ri-id-card-line"></i>
                                    <Link href="/dashboard/profile">
                                        个人资料
                                    </Link>
                                </li>
                                <li className={'flex items-center gap-2'}>
                                    <i className="ri-settings-line"></i>
                                    <Link href="/dashboard/profile">
                                        设置
                                    </Link>
                                </li>
                            </ul>
                        </SheetContent>
                    </Sheet>
                </div>
            </header>
        </div>
    );
}