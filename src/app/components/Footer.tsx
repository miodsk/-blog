export default function Footer() {
    return (
        <section className={'lg:px-33 px-5 py-10 my-20 mt-30 border-t'}>
            <div className={'flex lg:flex-row flex-col items-start justify-between gap-15 lg:gap-3'}>
                {/* 左侧：品牌与社交图标 */}
                <div className="flex-1">
                    <h1 className={'text-2xl font-bold'}>浪白马博客</h1>
                    <p className={'text-sm text-gray-400 w-[70%]'}>Deep, Dark, Fantasy</p>
                    <div className={'flex items-center gap-2 mt-2'}>
                        <a href="#" className={'px-3 bg-white py-2 rounded-lg inline-block'}>
                            <i className={'ri-qq-fill text-[#0096FF]'}></i>
                        </a>
                        <a href="#" className={'px-3 bg-white py-2 rounded-lg inline-block'}>
                            <i className="ri-bilibili-fill text-[#F57ECB]"></i>
                        </a>
                        <a href="#" className={'px-3 bg-white py-2 rounded-lg inline-block'}>
                            <i className={'ri-wechat-fill text-green-400'}></i>
                        </a>
                    </div>
                </div>

                {/* 中间：联系方式 - 已修正嵌套错误 */}
                <div className="flex-1">
                    <h4 className={'text-lg text-gray-100 capitalize mb-4'}>联系我</h4>
                    <ul className="space-y-3"> {/* 使用 ul 配合 space-y 控制间距更专业 */}
                        <li>
                            <a href="#"
                               className={'text-sm text-gray-400 flex items-center gap-1 hover:text-white transition-colors'}>
                                <i className={'ri-qq-fill text-[#0096FF]'}></i>
                                <span className={'ml-2'}>1131156534</span>
                            </a>
                        </li>
                        <li>
                            <a href="#"
                               className={'text-sm text-gray-400 flex items-center gap-1 hover:text-white transition-colors'}>
                                <i className={'ri-wechat-fill text-green-400'}></i>
                                <span className={'ml-2'}>15539819367</span>
                            </a>
                        </li>
                        <li>
                            <a href="#"
                               className={'text-sm text-gray-400 flex items-center gap-1 hover:text-white transition-colors'}>
                                <i className={'ri-mail-fill text-white'}></i>
                                <span className={'ml-2'}>1131156534@qq.com</span>
                            </a>
                        </li>
                        <li>
                            <a href="#"
                               className={'text-sm text-gray-400 flex items-center gap-1 hover:text-white transition-colors'}>
                                <i className={'ri-phone-fill text-white'}></i>
                                <span className={'ml-2'}>15539819367</span>
                            </a>
                        </li>
                    </ul>
                </div>

                {/* 右侧：友情链接 */}
                <div className="flex-1">
                    <h4 className={'text-lg text-gray-100 capitalize mb-4'}>友情链接</h4>
                    <div className="flex flex-col gap-3">
                        <a href="http://chat.langbaima.top"
                           className={'text-sm text-gray-400 hover:text-white transition-colors'}>
                            聊天室：chat.langbaima.top
                        </a>
                        <a href="#" className={'text-sm text-gray-400 hover:text-white transition-colors'}>
                            ai小工具：ai.langbaima.top
                        </a>
                        <a href="http://www.langbaima.top"
                           className={'text-sm text-gray-400 hover:text-white transition-colors'}>
                            电脑商城：www.langbaima.top
                        </a>
                        <a href="http://shop.langbaima.top"
                           className={'text-sm text-gray-400 hover:text-white transition-colors'}>
                            手机商城：shop.langbaima.top
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
}