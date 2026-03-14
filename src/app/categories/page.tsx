'use client'
import {defaultArticle, defaultAvatar} from "@/app/components/images";
import Image from "next/image";
import Link from "next/link";
import {useState} from "react";


export default function Page() {
    const [categories, setCategories] = useState([
        {id: 1, Title: '科技', slug: 'technology', thumbnail: "/images/category/technology.avif"},
        {id: 2, Title: '健康', slug: 'health', thumbnail: "/images/category/health.avif"},
        {id: 3, Title: '营养', slug: 'nutrition', thumbnail: "/images/category/nutrition.avif"},
        {id: 4, Title: '娱乐', slug: 'entertainment', thumbnail: "/images/category/entertainment.avif"},
        {id: 5, Title: '商业', slug: 'business', thumbnail: "/images/category/business.avif"},
        {id: 6, Title: '运动', slug: 'fitness', thumbnail: "/images/category/fitness.avif"},
        {id: 7, Title: '教育', slug: 'education', thumbnail: "/images/category/education.avif"},
        {id: 8, Title: '文化', slug: 'culture', thumbnail: "/images/category/culture.avif"},
        {id: 9, Title: '旅游', slug: 'travel', thumbnail: "/images/category/travel.avif"},
    ])
    return <div>
        <section className={'lg:px-33 px-5 lg:my-30 my-10'}>
            <div className={'mb-10 relative'}>
                <h1 className={'lg:text-5xl text-2xl font-bold'}>分类</h1>
                <p className={'italic text-sm mt-3 text-gray-500'}>hello?</p>
            </div>
            <div className={'grid  grid-cols-1 lg:grid-cols-4 gap-10 justify-between mt-10'}>
                {categories.map((category, index) => (
                    <Link href={`/categories/${category.slug}`}>
                        <div className={'relative w-full h-[4rem] group overflow-hidden rounded-xl'} key={category.id}>

                            <Image
                                className={'object-cover transition-transform duration-500 group-hover:scale-110'}
                                fill
                                src={category.thumbnail}
                                alt={category.Title}
                            />

                            <div className={'absolute inset-0 bg-black/40 z-10'}/>
                            <div className="absolute inset-0 z-20 flex items-center justify-center p-4">
                                <h1 className={'text-xl font-bold text-white text-center leading-tight tracking-wide'}>
                                    {category.Title}
                                </h1>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </section>
    </div>;
}