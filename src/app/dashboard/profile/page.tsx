'use client'
import {defaultAvatar} from "@/app/components/images";
import Image from "next/image";
import type {Profile, Stat} from "@/types";
import {supabaseClient} from "@/lib/supabaseClient";
import {useAuth} from "@/context/AuthContext";
import {useEffect, useState, useCallback, useRef} from "react";

interface Toast {
    message: string;
    type: 'success' | 'error';
}

export default function Page() {
    const {user, profile: authProfile, loading: authLoading} = useAuth();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [editing, setEditing] = useState(false);
    const [toast, setToast] = useState<Toast | null>(null);
    const [stats, setStats] = useState<Stat[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Editable form fields
    const [form, setForm] = useState({
        full_name: '',
        biography: '',
        country: '',
        job_title: '',
    });

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({message, type});
        setTimeout(() => setToast(null), 3000);
    };

    const fetchProfile = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const {data, error} = await supabaseClient
                .from('profile')
                .select('*')
                .eq('id', user.id)
                .single();

            if (error) throw error;
            const p = data as Profile;
            setProfile(p);
            setForm({
                full_name: p.full_name ?? '',
                biography: p.biography ?? '',
                country: p.country ?? '',
                job_title: p.job_title ?? '',
            });

            // Fetch stats
            const {data: articles} = await supabaseClient
                .from('article')
                .select('views')
                .eq('profile_id', user.id);

            const articleList = articles ?? [];
            const totalViews = articleList.reduce((sum: number, a: { views: number }) => sum + (a.views ?? 0), 0);

            setStats([
                {title: "文章数", value: articleList.length, icon: "ri-article-line", text: "text-emerald-600", bg: "bg-emerald-50"},
                {title: "总浏览量", value: totalViews, icon: "ri-eye-line", text: "text-blue-600", bg: "bg-blue-50"},
            ]);
        } catch (err) {
            console.error('Failed to fetch profile:', err);
            showToast('加载个人资料失败', 'error');
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        if (!authLoading && user) {
            fetchProfile();
        }
        if (!authLoading && !user) {
            setLoading(false);
        }
    }, [authLoading, user, fetchProfile]);

    const handleSave = async () => {
        if (!user) return;
        setSaving(true);
        try {
            const {error} = await supabaseClient
                .from('profile')
                .update({
                    full_name: form.full_name,
                    biography: form.biography,
                    country: form.country,
                    job_title: form.job_title,
                })
                .eq('id', user.id);

            if (error) throw error;
            setProfile(prev => prev ? {...prev, ...form} : prev);
            setEditing(false);
            showToast('个人资料已更新', 'success');
        } catch (err) {
            console.error('Failed to update profile:', err);
            showToast('更新失败，请重试', 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        setUploading(true);
        try {
            const ext = file.name.split('.').pop();
            const filePath = `avatars/${user.id}-${Date.now()}.${ext}`;

            const {error: uploadError} = await supabaseClient.storage
                .from('thumbnails')
                .upload(filePath, file, {upsert: true});

            if (uploadError) throw uploadError;

            const {data: urlData} = supabaseClient.storage
                .from('thumbnails')
                .getPublicUrl(filePath);

            const publicUrl = urlData.publicUrl;

            const {error: updateError} = await supabaseClient
                .from('profile')
                .update({image: publicUrl})
                .eq('id', user.id);

            if (updateError) throw updateError;

            setProfile(prev => prev ? {...prev, image: publicUrl} : prev);
            showToast('头像已更新', 'success');
        } catch (err) {
            console.error('Failed to upload avatar:', err);
            showToast('头像上传失败', 'error');
        } finally {
            setUploading(false);
        }
    };

    if (authLoading || loading) {
        return (
            <div className={'lg:px-33 px-5 my-20 flex items-center justify-center min-h-[50vh]'}>
                <div className={'text-gray-400 text-lg'}>加载中...</div>
            </div>
        );
    }

    if (!user || !profile) {
        return (
            <div className={'lg:px-33 px-5 my-20 flex items-center justify-center min-h-[50vh]'}>
                <div className={'text-gray-400 text-lg'}>请先登录</div>
            </div>
        );
    }

    return (
        <div>
            {/* Toast */}
            {toast && (
                <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-lg text-sm shadow-lg transition-all ${
                    toast.type === 'success'
                        ? 'bg-green-800 text-green-100 border border-green-700'
                        : 'bg-red-800 text-red-100 border border-red-700'
                }`}>
                    {toast.message}
                </div>
            )}

            <section className={'lg:px-33 px-5 my-20 space-y-10'}>
                {/* Profile Header */}
                <div className={'p-8 rounded-lg bg-[#07050D] border border-[#110c1f]'}>
                    <div className={'flex flex-col lg:flex-row items-center lg:items-start gap-8'}>
                        {/* Avatar */}
                        <div className={'relative group'}>
                            <Image
                                width={120} height={120}
                                src={profile.image || defaultAvatar}
                                alt={profile.full_name ?? '头像'}
                                unoptimized
                                className={'w-30 h-30 rounded-full object-cover border-2 border-[#110c1f]'}
                            />
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                className={'absolute inset-0 rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center'}
                            >
                                <i className={`${uploading ? 'ri-loader-4-line animate-spin' : 'ri-camera-line'} text-xl text-white`}></i>
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleAvatarUpload}
                                className={'hidden'}
                            />
                        </div>

                        {/* Info */}
                        <div className={'flex-1 text-center lg:text-left space-y-2'}>
                            <h1 className={'text-2xl font-bold'}>{profile.full_name || '未设置姓名'}</h1>
                            <p className={'text-gray-400'}>{profile.biography || '暂无简介'}</p>
                            <div className={'flex flex-wrap justify-center lg:justify-start gap-4 mt-3'}>
                                {profile.job_title && (
                                    <span className={'text-sm text-gray-500'}>
                                        <i className={'ri-briefcase-line me-1'}></i>{profile.job_title}
                                    </span>
                                )}
                                {profile.country && (
                                    <span className={'text-sm text-gray-500'}>
                                        <i className={'ri-map-pin-line me-1'}></i>{profile.country}
                                    </span>
                                )}
                                {profile.role && (
                                    <span className={'text-sm text-gray-500'}>
                                        <i className={'ri-shield-user-line me-1'}></i>{profile.role}
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Edit Toggle */}
                        <button
                            onClick={() => setEditing(!editing)}
                            className={'px-4 py-2 rounded-lg bg-purple-700 hover:bg-purple-600 transition-colors text-sm'}
                        >
                            <i className={`${editing ? 'ri-close-line' : 'ri-edit-line'} me-1`}></i>
                            {editing ? '取消' : '编辑资料'}
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-4'}>
                    {stats.map((stat: Stat, index: number) => (
                        <div key={index}
                             className={'p-5 rounded-lg flex items-center bg-[#07050D]/50 gap-6 border border-[#110c1f]'}>
                            <i className={`${stat.icon} ${stat.bg} text-3xl rounded-lg p-1 ${stat.text}`}></i>
                            <div>
                                <h2 className={'font-bold'}>{stat.value}</h2>
                                <p className={'text-md text-gray-300'}>{stat.title}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Edit Form */}
                {editing && (
                    <div className={'p-8 rounded-lg bg-[#07050D] border border-[#110c1f] space-y-6'}>
                        <h2 className={'text-lg font-semibold'}>编辑个人资料</h2>
                        <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                            <div className={'space-y-2'}>
                                <label className={'text-sm text-gray-400'}>姓名</label>
                                <input
                                    type="text"
                                    value={form.full_name}
                                    onChange={(e) => setForm(prev => ({...prev, full_name: e.target.value}))}
                                    className={'w-full px-4 py-2.5 rounded-lg bg-[#0d0a16] border border-[#110c1f] text-sm text-gray-200 focus:outline-none focus:border-purple-600 transition-colors'}
                                />
                            </div>
                            <div className={'space-y-2'}>
                                <label className={'text-sm text-gray-400'}>职位</label>
                                <input
                                    type="text"
                                    value={form.job_title}
                                    onChange={(e) => setForm(prev => ({...prev, job_title: e.target.value}))}
                                    className={'w-full px-4 py-2.5 rounded-lg bg-[#0d0a16] border border-[#110c1f] text-sm text-gray-200 focus:outline-none focus:border-purple-600 transition-colors'}
                                />
                            </div>
                            <div className={'space-y-2'}>
                                <label className={'text-sm text-gray-400'}>国家/地区</label>
                                <input
                                    type="text"
                                    value={form.country}
                                    onChange={(e) => setForm(prev => ({...prev, country: e.target.value}))}
                                    className={'w-full px-4 py-2.5 rounded-lg bg-[#0d0a16] border border-[#110c1f] text-sm text-gray-200 focus:outline-none focus:border-purple-600 transition-colors'}
                                />
                            </div>
                        </div>
                        <div className={'space-y-2'}>
                            <label className={'text-sm text-gray-400'}>个人简介</label>
                            <textarea
                                rows={4}
                                value={form.biography}
                                onChange={(e) => setForm(prev => ({...prev, biography: e.target.value}))}
                                className={'w-full px-4 py-2.5 rounded-lg bg-[#0d0a16] border border-[#110c1f] text-sm text-gray-200 focus:outline-none focus:border-purple-600 transition-colors resize-none'}
                            />
                        </div>
                        <div className={'flex justify-end'}>
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className={'px-6 py-2.5 rounded-lg bg-purple-700 hover:bg-purple-600 disabled:opacity-50 transition-colors text-sm'}
                            >
                                {saving ? '保存中...' : '保存修改'}
                            </button>
                        </div>
                    </div>
                )}
            </section>
        </div>
    );
}
