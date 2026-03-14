'use client'

import {useState, useEffect} from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {supabaseClient} from '@/lib/supabaseClient'
import type {Profile} from '@/types'

export default function Page() {
    const [profiles, setProfiles] = useState<Profile[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchProfiles = async () => {
            const {data, error} = await supabaseClient
                .from('profile')
                .select('*')

            if (!error && data) {
                setProfiles(data as Profile[])
            }
            setLoading(false)
        }
        fetchProfiles()
    }, [])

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

    return (
        <div>
            <section className={'lg:px-33 px-5 my-20 z-10 relative'}>
                <div className={'text-center mb-16'}>
                    <h1 className={'text-4xl lg:text-5xl font-bold mb-4'}>作者</h1>
                    <p className={'text-gray-400 max-w-xl mx-auto'}>
                        认识我们的创作者们
                    </p>
                </div>

                <div className={'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto'}>
                    {profiles.map((profile) => (
                        <Link href={`/author/${profile.id}`} key={profile.id}>
                            <div className={'bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl p-6 hover:border-indigo-500/30 transition-all duration-300 group'}>
                                <div className={'flex flex-col items-center text-center'}>
                                    <div className={'relative w-20 h-20 mb-4'}>
                                        <Image
                                            src={profile.image || '/ayanami01.jpg'}
                                            alt={profile.full_name}
                                            fill
                                            className={'rounded-full object-cover border-2 border-[#1a1530] group-hover:border-indigo-500/50 transition-colors'}
                                        />
                                    </div>
                                    <h2 className={'text-lg font-semibold mb-1 group-hover:text-indigo-400 transition-colors'}>
                                        {profile.full_name}
                                    </h2>
                                    {profile.job_title && (
                                        <p className={'text-sm text-gray-500 mb-3'}>{profile.job_title}</p>
                                    )}
                                    {profile.country && (
                                        <span className={'text-xs text-gray-600 flex items-center gap-1'}>
                                            <i className={'ri-map-pin-line'}></i>
                                            {profile.country}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {profiles.length === 0 && !loading && (
                    <p className={'text-center text-gray-500 mt-10'}>暂无作者</p>
                )}
            </section>
        </div>
    )
}
