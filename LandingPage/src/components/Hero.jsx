import React from 'react';
import { motion } from 'framer-motion';
import Typewriter from 'typewriter-effect';
import { ChevronDown, Download, MessageCircle } from 'lucide-react';

const Hero = () => {
    return (
        <section
            id="hero"
            className="relative w-full min-h-screen flex items-center justify-center overflow-hidden"
        >
            {/* ===== Full-Width Background Image ===== */}
            <div className="absolute inset-0 w-full h-full">
                <img
                    src="/assets/hero.png"
                    alt=""
                    className="w-full h-full object-cover"
                />
                {/* Dark overlay to make text readable over white bg */}
                <div className="absolute inset-0 bg-[#020617]/80" />
                <div className="absolute inset-0 bg-gradient-to-b from-[#020617]/60 via-transparent to-[#020617]/90" />
            </div>

            {/* ===== Background Effects ===== */}

            {/* Grid Pattern */}
            <div className="absolute inset-0 bg-grid opacity-[0.04]" />

            {/* Radial gradient overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(139,92,246,0.12),transparent)]" />

            {/* Animated orbs */}
            <div className="absolute top-1/4 right-[10%] w-[300px] h-[300px] md:w-[500px] md:h-[500px] bg-purple-600/15 rounded-full blur-[100px] animate-blob" />
            <div className="absolute bottom-1/4 left-[10%] w-[250px] h-[250px] md:w-[400px] md:h-[400px] bg-cyan-600/10 rounded-full blur-[100px] animate-blob" style={{ animationDelay: '2s' }} />

            {/* Floating particles */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(6)].map((_, i) => (
                    <motion.div
                        key={i}
                        className="absolute w-1 h-1 md:w-1.5 md:h-1.5 bg-purple-400/30 rounded-full"
                        style={{
                            top: `${15 + i * 15}%`,
                            left: `${10 + i * 16}%`,
                        }}
                        animate={{
                            y: [0, -30, 0],
                            opacity: [0.2, 0.6, 0.2],
                        }}
                        transition={{
                            duration: 3 + i * 0.5,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.7,
                        }}
                    />
                ))}
            </div>

            {/* ===== Main Content - Centered Over Image ===== */}
            <div className="relative z-10 w-full max-w-5xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 pt-24 pb-16 sm:pt-32 sm:pb-24 text-center">
                {/* Logo */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, type: 'spring' }}
                    className="mb-4 sm:mb-8 flex justify-center"
                >
                    <div className="relative">
                        <div className="absolute inset-0 bg-purple-500/30 rounded-2xl blur-xl animate-pulse-glow" />
                        <img
                            src="/assets/logo.png"
                            alt="Znet Starlink"
                            className="relative w-16 h-16 xs:w-20 xs:h-20 sm:w-28 sm:h-28 rounded-2xl drop-shadow-[0_0_30px_rgba(139,92,246,0.6)]"
                        />
                    </div>
                </motion.div>

                {/* Title */}
                <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-extrabold mb-3 sm:mb-6 leading-[1.05] tracking-tight font-poppins"
                >
                    <span className="text-white">Znet</span>
                    <br className="sm:hidden" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-l from-cyan-400 via-purple-400 to-violet-500"> Starlink</span>
                </motion.h1>

                {/* Typewriter */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-lg xs:text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-gray-200 mb-4 sm:mb-8 h-12 xs:h-14 sm:h-20"
                >
                    <Typewriter
                        options={{
                            strings: [
                                'أدر مشتركيك بكل سهولة',
                                'تابع التحصيلات لحظة بلحظة',
                                'الأداة الأمثل لوكلاء الشبكة',
                            ],
                            autoStart: true,
                            loop: true,
                            delay: 50,
                            deleteSpeed: 30,
                        }}
                    />
                </motion.div>

                {/* Description */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    className="text-sm xs:text-base sm:text-lg lg:text-xl text-gray-300 mb-6 sm:mb-10 max-w-2xl mx-auto leading-relaxed"
                >
                    التطبيق المتكامل لوكلاء الشبكة. أدر مشتركيك، تابع المدفوعات
                    والتسويات، واحصل على تقارير فورية من أي مكان.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                    className="flex flex-row gap-3 xs:gap-4 justify-center"
                >
                    <a href="#download" className="btn-primary text-sm xs:text-base sm:text-lg px-5 xs:px-8 sm:px-10 py-3 sm:py-4">
                        <Download className="w-5 h-5" />
                        <span className="hidden xs:inline">تحميل التطبيق</span>
                    </a>
                    <a href="#developers" className="btn-secondary text-sm xs:text-base sm:text-lg px-5 xs:px-8 sm:px-10 py-3 sm:py-4">
                        <MessageCircle className="w-5 h-5" />
                        <span className="hidden xs:inline">تواصل معنا</span>
                    </a>
                </motion.div>

                {/* Stats Mini Row */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    className="flex items-center justify-center gap-4 xs:gap-8 sm:gap-14 mt-8 sm:mt-16"
                >
                    {[
                        { value: '+1000', label: 'مشترك مُدار' },
                        { value: '24/7', label: 'دعم فني' },
                        { value: '99.9%', label: 'وقت تشغيل' },
                    ].map((stat, i) => (
                        <div key={i} className="text-center">
                            <div className="text-lg xs:text-xl sm:text-2xl md:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 font-poppins">
                                {stat.value}
                            </div>
                            <div className="text-[10px] xs:text-xs sm:text-sm text-gray-400 mt-0.5 sm:mt-1">{stat.label}</div>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Scroll indicator */}
            <motion.a
                href="#features"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-400 hover:text-gray-200 transition-colors cursor-pointer z-10"
            >
                <span className="text-xs tracking-widest">اكتشف المزيد</span>
                <motion.div
                    animate={{ y: [0, 8, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                >
                    <ChevronDown className="w-5 h-5" />
                </motion.div>
            </motion.a>

            {/* Bottom fade */}
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#020617] to-transparent pointer-events-none z-[5]" />
        </section>
    );
};

export default Hero;
