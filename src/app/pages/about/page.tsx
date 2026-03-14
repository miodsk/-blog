export default function Page() {
    return (
        <div>
            <section className={'lg:px-33 px-5 my-20 z-10 relative'}>
                {/* 页面标题 */}
                <div className={'text-center mb-16'}>
                    <h1 className={'text-4xl lg:text-5xl font-bold mb-4'}>关于</h1>
                    <p className={'text-gray-400 max-w-xl mx-auto'}>
                        这是一个Next16+Supabase的简易博客网站
                    </p>
                </div>

                <div className={'max-w-4xl mx-auto space-y-12'}>
                    {/* 博客介绍 */}
                    <div className={'bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl p-8'}>
                        <h2 className={'text-2xl font-semibold mb-4 flex items-center gap-2'}>
                            <i className={'ri-quill-pen-line text-indigo-400'}></i>
                            浪白马博客
                        </h2>
                        <p className={'text-gray-400 leading-relaxed'}>
                            Deep, Dark, Fantasy
                        </p>
                    </div>

                    {/* 技术栈 */}
                    <div className={'bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl p-8'}>
                        <h2 className={'text-2xl font-semibold mb-6 flex items-center gap-2'}>
                            <i className={'ri-code-s-slash-line text-indigo-400'}></i>
                            技术栈
                        </h2>
                        <div className={'grid grid-cols-1 md:grid-cols-3 gap-6'}>
                            <div className={'bg-[#0a0818] border border-[#1a1530] rounded-xl p-6 text-center'}>
                                <div
                                    className={'bg-black/50 w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4'}>
                                    <i className={'ri-nextjs-fill text-3xl text-white'}></i>
                                </div>
                                <h3 className={'font-semibold mb-2'}>Next.js</h3>
                                <p className={'text-xs text-gray-500'}>
                                    基于 React 的全栈框架，使用 App Router 构建高性能页面
                                </p>
                            </div>
                            <div className={'bg-[#0a0818] border border-[#1a1530] rounded-xl p-6 text-center'}>
                                <div
                                    className={'bg-emerald-500/10 w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4'}>
                                    <i className={'ri-database-2-line text-3xl text-emerald-400'}></i>
                                </div>
                                <h3 className={'font-semibold mb-2'}>Supabase</h3>
                                <p className={'text-xs text-gray-500'}>
                                    开源的 Firebase 替代方案，提供数据库、认证和实时订阅
                                </p>
                            </div>
                            <div className={'bg-[#0a0818] border border-[#1a1530] rounded-xl p-6 text-center'}>
                                <div
                                    className={'bg-sky-500/10 w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4'}>
                                    <i className={'ri-tailwind-css-fill text-3xl text-sky-400'}></i>
                                </div>
                                <h3 className={'font-semibold mb-2'}>Tailwind CSS</h3>
                                <p className={'text-xs text-gray-500'}>
                                    工具类优先的 CSS 框架，快速构建现代化的响应式界面
                                </p>
                            </div>
                        </div>
                        <div className={'mt-6 flex flex-wrap gap-3'}>
                            {['TypeScript', 'React 19', 'Radix UI', 'Remix Icon', 'Vercel'].map((tech) => (
                                <span key={tech}
                                      className={'bg-[#0a0818] border border-[#1a1530] text-xs text-gray-400 px-3 py-1.5 rounded-full'}>
                                    {tech}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* 作者信息 */}
                    <div className={'bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl p-8'}>
                        <h2 className={'text-2xl font-semibold mb-6 flex items-center gap-2'}>
                            <i className={'ri-user-heart-line text-indigo-400'}></i>
                            关于作者
                        </h2>
                        <div className={'flex flex-col md:flex-row items-center md:items-start gap-6'}>
                            <div
                                className={'w-24 h-24 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0'}>
                                <i className={'ri-user-line text-4xl text-indigo-400'}></i>
                            </div>
                            <div>
                                <h3 className={'text-xl font-semibold mb-2'}>浪白马</h3>
                                <p className={'text-gray-400 leading-relaxed mb-4'}>
                                    Hello World
                                </p>
                                <div className={'flex items-center gap-3'}>
                                    <a href={'https://wpa.qq.com/msgrd?v=3&uin=1131156534&site=qq&menu=yes'} target={'_blank'} rel={'noopener noreferrer'}
                                       className={'bg-[#0a0818] border border-[#1a1530] p-2 px-3 rounded-lg hover:border-indigo-500/50 transition-colors'}
                                       title={'QQ: 1131156534'}>
                                        <i className={'ri-qq-fill text-[#0096FF]'}></i>
                                    </a>
                                    <a href={'https://space.bilibili.com/6857725'} target={'_blank'} rel={'noopener noreferrer'}
                                       className={'bg-[#0a0818] border border-[#1a1530] p-2 px-3 rounded-lg hover:border-indigo-500/50 transition-colors'}
                                       title={'Bilibili'}>
                                        <i className={'ri-bilibili-fill text-[#F57ECB]'}></i>
                                    </a>
                                    <span
                                       className={'bg-[#0a0818] border border-[#1a1530] p-2 px-3 rounded-lg hover:border-indigo-500/50 transition-colors cursor-default'}
                                       title={'微信: 15539819367'}>
                                        <i className={'ri-wechat-fill text-green-400'}></i>
                                    </span>
                                    <a href={'mailto:1131156534@qq.com'}
                                       className={'bg-[#0a0818] border border-[#1a1530] p-2 px-3 rounded-lg hover:border-indigo-500/50 transition-colors'}
                                       title={'1131156534@qq.com'}>
                                        <i className={'ri-mail-fill text-white'}></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
