export default function Page() {
    return (
        <div>
            <section className={'lg:px-33 px-5 my-20 z-10 relative'}>
                {/* 页面标题 */}
                <div className={'text-center mb-16'}>
                    <h1 className={'text-4xl lg:text-5xl font-bold mb-4'}>联系我</h1>
                    <p className={'text-gray-400 max-w-xl mx-auto'}>
                        如果你有任何问题、建议或合作意向，欢迎通过以下方式联系我
                    </p>
                </div>

                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-10 max-w-5xl mx-auto'}>
                    {/* 左侧：联系信息 */}
                    <div className={'space-y-8'}>
                        <div className={'bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl p-8'}>
                            <h2 className={'text-2xl font-semibold mb-6'}>联系方式</h2>
                            <ul className={'space-y-5'}>
                                <li>
                                    <a href={'mailto:1131156534@qq.com'}
                                       className={'flex items-center gap-4 text-gray-400 hover:text-white transition-colors'}>
                                        <span className={'bg-indigo-500/20 p-3 rounded-lg'}>
                                            <i className={'ri-mail-fill text-indigo-400 text-xl'}></i>
                                        </span>
                                        <div>
                                            <p className={'text-xs text-gray-500'}>邮箱</p>
                                            <p className={'text-sm'}>1131156534@qq.com</p>
                                        </div>
                                    </a>
                                </li>
                                <li>
                                    <a href={'#'}
                                       className={'flex items-center gap-4 text-gray-400 hover:text-white transition-colors'}>
                                        <span className={'bg-blue-500/20 p-3 rounded-lg'}>
                                            <i className={'ri-qq-fill text-[#0096FF] text-xl'}></i>
                                        </span>
                                        <div>
                                            <p className={'text-xs text-gray-500'}>QQ</p>
                                            <p className={'text-sm'}>1131156534</p>
                                        </div>
                                    </a>
                                </li>
                                <li>
                                    <a href={'#'}
                                       className={'flex items-center gap-4 text-gray-400 hover:text-white transition-colors'}>
                                        <span className={'bg-green-500/20 p-3 rounded-lg'}>
                                            <i className={'ri-wechat-fill text-green-400 text-xl'}></i>
                                        </span>
                                        <div>
                                            <p className={'text-xs text-gray-500'}>微信</p>
                                            <p className={'text-sm'}>15539819367</p>
                                        </div>
                                    </a>
                                </li>
                                <li>
                                    <a href={'#'}
                                       className={'flex items-center gap-4 text-gray-400 hover:text-white transition-colors'}>
                                        <span className={'bg-pink-500/20 p-3 rounded-lg'}>
                                            <i className={'ri-bilibili-fill text-[#F57ECB] text-xl'}></i>
                                        </span>
                                        <div>
                                            <p className={'text-xs text-gray-500'}>Bilibili</p>
                                            <p className={'text-sm'}>浪白马</p>
                                        </div>
                                    </a>
                                </li>
                                <li>
                                    <a href={'#'}
                                       className={'flex items-center gap-4 text-gray-400 hover:text-white transition-colors'}>
                                        <span className={'bg-white/10 p-3 rounded-lg'}>
                                            <i className={'ri-phone-fill text-white text-xl'}></i>
                                        </span>
                                        <div>
                                            <p className={'text-xs text-gray-500'}>电话</p>
                                            <p className={'text-sm'}>15539819367</p>
                                        </div>
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* 右侧：联系表单 */}
                    <div className={'bg-[#07050d]/50 backdrop-blur-sm border border-[#110c1f] rounded-2xl p-8'}>
                        <h2 className={'text-2xl font-semibold mb-6'}>给我留言</h2>
                        <form className={'space-y-5'}>
                            <div className={'flex flex-col gap-2'}>
                                <label className={'text-sm text-gray-400'}>昵称</label>
                                <input
                                    type={'text'}
                                    placeholder={'你的名字'}
                                    className={'w-full bg-[#0a0818] border border-[#1a1530] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors'}
                                />
                            </div>
                            <div className={'flex flex-col gap-2'}>
                                <label className={'text-sm text-gray-400'}>邮箱</label>
                                <input
                                    type={'email'}
                                    placeholder={'your@email.com'}
                                    className={'w-full bg-[#0a0818] border border-[#1a1530] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors'}
                                />
                            </div>
                            <div className={'flex flex-col gap-2'}>
                                <label className={'text-sm text-gray-400'}>主题</label>
                                <input
                                    type={'text'}
                                    placeholder={'留言主题'}
                                    className={'w-full bg-[#0a0818] border border-[#1a1530] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors'}
                                />
                            </div>
                            <div className={'flex flex-col gap-2'}>
                                <label className={'text-sm text-gray-400'}>内容</label>
                                <textarea
                                    rows={5}
                                    placeholder={'请输入你的留言...'}
                                    className={'w-full bg-[#0a0818] border border-[#1a1530] rounded-lg px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500 transition-colors resize-none'}
                                />
                            </div>
                            <button
                                type={'button'}
                                className={'w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg text-sm font-semibold transition-colors active:scale-[0.98]'}
                            >
                                发送留言
                                <i className={'ri-send-plane-line ml-2'}></i>
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </div>
    )
}
