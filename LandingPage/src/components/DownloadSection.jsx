import React from 'react';
import { motion } from 'framer-motion';
import { Download, Smartphone, CheckCircle2, ArrowLeft } from 'lucide-react';

const appFeatures = [
    'إدارة المشتركين وتعديل بياناتهم',
    'تسجيل المدفوعات ومتابعة التحصيلات',
    'عرض التسويات والتقارير المالية',
    'إشعارات فورية بالتحديثات والمهام',
];

const DownloadSection = () => {
    return (
        <section id="download" className="relative py-14 sm:py-28 overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-950/10 to-transparent pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="relative glass-card-static overflow-hidden border border-white/5 !p-0 sm:!p-0">
                    {/* Inner glow effects */}
                    <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-bl from-purple-600/10 to-transparent pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-cyan-600/10 to-transparent pointer-events-none" />

                    <div className="relative z-10 flex flex-col lg:flex-row items-center gap-6 sm:gap-10 lg:gap-16 p-4 xs:p-6 sm:p-10 lg:p-16">
                        {/* Phone Mockup Side */}
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7 }}
                            className="w-full lg:w-2/5 flex justify-center"
                        >
                            <div className="relative">
                                {/* Phone frame glow */}
                                <div className="absolute -inset-6 bg-gradient-to-tr from-purple-600/20 to-cyan-600/20 rounded-[3rem] blur-2xl" />

                                {/* Phone frame */}
                                <div className="relative w-[180px] xs:w-[220px] sm:w-[260px] h-[360px] xs:h-[440px] sm:h-[520px] bg-gradient-to-b from-gray-800 to-gray-900 rounded-[2rem] xs:rounded-[2.5rem] sm:rounded-[3rem] p-1.5 xs:p-2 sm:p-3 shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
                                    {/* Notch */}
                                    <div className="absolute top-3 sm:top-4 left-1/2 -translate-x-1/2 w-20 sm:w-24 h-5 sm:h-6 bg-black rounded-full z-20" />

                                    {/* Screen */}
                                    <div className="w-full h-full rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-[#1e1b4b] to-[#020617] overflow-hidden flex flex-col items-center justify-center relative">
                                        <div className="absolute inset-0 bg-grid opacity-[0.06]" />

                                        <motion.img
                                            src="/assets/logo.png"
                                            alt="Znet Starlink"
                                            className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl relative z-10"
                                            animate={{ scale: [1, 1.05, 1] }}
                                            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                        />

                                        <p className="text-white font-bold text-lg sm:text-xl mt-3 relative z-10 font-poppins">Znet Starlink</p>
                                        <p className="text-gray-400 text-xs sm:text-sm mt-1 relative z-10">لوحة تحكم الوكيل</p>

                                        {/* Decorative bars */}
                                        <div className="mt-6 sm:mt-8 space-y-2 sm:space-y-3 w-3/4 relative z-10">
                                            {[70, 90, 50].map((w, i) => (
                                                <motion.div
                                                    key={i}
                                                    className="h-2 sm:h-2.5 rounded-full bg-gradient-to-r from-purple-500/30 to-cyan-500/30"
                                                    initial={{ width: 0 }}
                                                    whileInView={{ width: `${w}%` }}
                                                    viewport={{ once: true }}
                                                    transition={{ delay: 0.5 + i * 0.2, duration: 0.8 }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Floating elements around phone */}
                                <motion.div
                                    className="absolute -top-3 -right-3 w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-purple-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30"
                                    animate={{ y: [0, -8, 0], rotate: [0, 5, 0] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                                >
                                    <Smartphone className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                                </motion.div>

                                <motion.div
                                    className="absolute -bottom-2 -left-2 w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-cyan-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/30"
                                    animate={{ y: [0, 8, 0] }}
                                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                                >
                                    <Download className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                                </motion.div>
                            </div>
                        </motion.div>

                        {/* Content Side */}
                        <motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.7, delay: 0.2 }}
                            className="w-full lg:w-3/5 text-center lg:text-right"
                        >
                            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm font-medium mb-5">
                                تطبيق الوكيل
                            </span>

                            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl font-extrabold mb-4 sm:mb-6">
                                <span className="text-white">حمّل تطبيق </span>
                                <span className="text-transparent bg-clip-text bg-gradient-to-l from-cyan-400 to-purple-400 font-poppins">Znet Starlink</span>
                            </h2>

                            <p className="text-sm xs:text-base sm:text-lg text-gray-400 mb-6 sm:mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                                أدر عملك كوكيل بالكامل من هاتفك. تابع مشتركيك، سجّل
                                المدفوعات، واطّلع على تسوياتك المالية بسهولة تامة.
                            </p>

                            {/* Feature checklist */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 xs:gap-3 sm:gap-4 mb-6 sm:mb-10">
                                {appFeatures.map((feat, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: 20 }}
                                        whileInView={{ opacity: 1, x: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ delay: 0.3 + i * 0.1 }}
                                        className="flex items-center gap-3 text-right"
                                    >
                                        <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
                                        <span className="text-sm sm:text-base text-gray-300">{feat}</span>
                                    </motion.div>
                                ))}
                            </div>

                            {/* Download Buttons */}
                            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                                <motion.a
                                    href="https://loadly.io/znetstarlink"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-primary text-sm xs:text-base sm:text-lg px-6 xs:px-8 sm:px-10 py-3 sm:py-4 w-full sm:w-auto"
                                    whileHover={{ scale: 1.03 }}
                                    whileTap={{ scale: 0.97 }}
                                >
                                    <Download className="w-5 h-5 sm:w-6 sm:h-6" />
                                    <span>تحميل للأندرويد</span>
                                    <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                                </motion.a>

                                <div className="relative group w-full sm:w-auto">
                                    <div className="btn-secondary opacity-60 grayscale-[0.5] cursor-not-allowed text-sm xs:text-base sm:text-lg px-6 xs:px-8 sm:px-10 py-3 sm:py-4 w-full sm:w-auto flex items-center justify-center gap-2">
                                        <Smartphone className="w-5 h-5 sm:w-6 sm:h-6" />
                                        <span>نسخة iOS</span>
                                        <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">قريباً</span>
                                    </div>
                                </div>
                            </div>

                            <p className="mt-4 sm:mt-5 text-xs sm:text-sm text-gray-500">
                                النسخة الحالية مستقرة للأندرويد وتدعم كافة الميزات
                            </p>
                        </motion.div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DownloadSection;
