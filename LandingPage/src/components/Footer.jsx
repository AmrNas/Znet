import React from 'react';
import { motion } from 'framer-motion';
import { Phone, MapPin, ArrowUp } from 'lucide-react';

const Footer = () => {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="relative pt-12 sm:pt-20 pb-6 overflow-hidden">
            {/* Top divider */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />

            {/* Background glow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-900/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-3 xs:px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 mb-10 sm:mb-16">
                    {/* Brand */}
                    <div className="text-center md:text-right">
                        <div className="flex items-center gap-2 xs:gap-3 justify-center md:justify-start mb-4">
                            <img src="/assets/logo.png" alt="Znet Starlink" className="w-8 h-8 xs:w-10 xs:h-10 rounded-xl" />
                            <span className="text-xl xs:text-2xl font-bold text-white font-poppins">
                                Znet<span className="text-gradient"> Starlink</span>
                            </span>
                        </div>
                        <p className="text-gray-400 text-xs xs:text-sm leading-relaxed max-w-xs mx-auto md:mx-0">
                            التطبيق المتكامل لوكلاء الشبكة. نوفر لك الأدوات اللازمة
                            لإدارة مشتركيك ومتابعة تحصيلاتك بكفاءة عالية.
                        </p>
                    </div>

                    {/* Quick Links */}
                    <div className="text-center">
                        <h4 className="text-lg font-bold text-white mb-4">روابط سريعة</h4>
                        <div className="flex flex-col gap-2.5">
                            {[
                                { label: 'الرئيسية', href: '#hero' },
                                { label: 'المميزات', href: '#features' },
                                { label: 'التطبيق', href: '#download' },
                                { label: 'فريق التطوير', href: '#developers' },
                            ].map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="text-gray-400 hover:text-white text-sm transition-colors duration-300"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Contact */}
                    <div className="text-center md:text-left">
                        <h4 className="text-lg font-bold text-white mb-4">تواصل معنا</h4>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 justify-center md:justify-start text-gray-400 text-sm">
                                <Phone className="w-4 h-4 text-purple-400 flex-shrink-0" />
                                <span className="font-poppins" dir="ltr">+963 938 644 438</span>
                            </div>
                            <div className="flex items-center gap-3 justify-center md:justify-start text-gray-400 text-sm">
                                <MapPin className="w-4 h-4 text-green-400 flex-shrink-0" />
                                <span>السويداء - سوريا</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-gray-500 text-xs sm:text-sm text-center sm:text-right">
                        &copy; {new Date().getFullYear()} Znet Starlink. جميع الحقوق محفوظة.
                    </p>

                    {/* Back to top */}
                    <motion.button
                        onClick={scrollToTop}
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 hover:border-purple-500/30 transition-all duration-300 cursor-pointer"
                        aria-label="العودة للأعلى"
                    >
                        <ArrowUp className="w-4 h-4" />
                    </motion.button>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
