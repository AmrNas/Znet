import React from 'react';
import { motion } from 'framer-motion';
import { Code2, Phone, Sparkles, ExternalLink } from 'lucide-react';

const DeveloperCard = ({ name, role, phone, portfolio, image, specialty, index }) => {
    return (
        <motion.div
            className="group relative w-full xs:w-[calc(50%-0.75rem)] sm:w-[calc(50%-1.25rem)] max-w-md"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{ delay: index * 0.2, duration: 0.6 }}
        >
            <div className="relative glass-card p-4 xs:p-5 sm:p-8 flex flex-col items-center text-center overflow-hidden">
                {/* Hover gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-3xl" />

                {/* Top accent line */}
                <div className="absolute top-0 left-[10%] right-[10%] h-px bg-gradient-to-r from-transparent via-purple-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                {/* Avatar */}
                <div className="relative mb-3 sm:mb-6">
                    {/* Glow ring */}
                    <div className="absolute -inset-1 xs:-inset-1.5 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full opacity-50 group-hover:opacity-80 blur-sm transition-opacity duration-500" />

                    <div className="relative w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 p-0.5">
                        <div className="w-full h-full rounded-full overflow-hidden">
                            <img
                                src={image}
                                alt={name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>

                    {/* Badge */}
                    <motion.div
                        className="absolute -bottom-1 -right-1 sm:-bottom-1.5 sm:-right-1.5 w-7 h-7 sm:w-8 sm:h-8 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30 z-20"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity }}
                    >
                        <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                    </motion.div>
                </div>

                {/* Name */}
                <h3 className="text-base xs:text-lg sm:text-2xl font-bold text-white mb-1.5 sm:mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-purple-300 group-hover:to-cyan-300 transition-all duration-300">
                    {name}
                </h3>

                {/* Specialty Badge */}
                <div className="inline-flex items-center gap-1.5 xs:gap-2 px-3 xs:px-4 py-1 xs:py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 mb-3 sm:mb-6">
                    <Code2 className="w-3 h-3 xs:w-3.5 xs:h-3.5 text-purple-400" />
                    <span className="text-[10px] xs:text-xs sm:text-sm font-medium text-purple-300 font-poppins">{specialty}</span>
                </div>

                {/* Info Items */}
                <div className="w-full space-y-1.5 xs:space-y-2.5 sm:space-y-3 bg-black/20 p-2.5 xs:p-4 sm:p-5 rounded-xl sm:rounded-2xl border border-white/5 mb-3 sm:mb-6">
                    {/* Role */}
                    <div className="flex items-center gap-2 xs:gap-3 p-1.5 xs:p-2 sm:p-2.5 rounded-xl hover:bg-white/5 transition-colors">
                        <div className="w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 flex-shrink-0 bg-purple-500/15 rounded-lg xs:rounded-xl flex items-center justify-center">
                            <Code2 className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-purple-400" />
                        </div>
                        <span className="text-xs xs:text-sm text-gray-300 text-right">{role}</span>
                    </div>

                    {/* Phone */}
                    <div className="flex items-center gap-2 xs:gap-3 p-1.5 xs:p-2 sm:p-2.5 rounded-xl hover:bg-white/5 transition-colors">
                        <div className="w-7 h-7 xs:w-8 xs:h-8 sm:w-9 sm:h-9 flex-shrink-0 bg-green-500/15 rounded-lg xs:rounded-xl flex items-center justify-center">
                            <Phone className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-green-400" />
                        </div>
                        <span className="text-xs xs:text-sm text-gray-300 font-poppins" dir="ltr">{phone}</span>
                    </div>
                </div>

                {/* Portfolio Button */}
                {portfolio && (
                    <a
                        href={portfolio}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 xs:gap-2.5 px-3 xs:px-6 py-2.5 xs:py-3 rounded-xl bg-gradient-to-r from-purple-500/15 to-cyan-500/15 border border-purple-500/20 text-xs xs:text-sm sm:text-base font-medium text-white hover:from-purple-500/25 hover:to-cyan-500/25 hover:border-purple-500/40 transition-all duration-300 group/btn"
                    >
                        <ExternalLink className="w-3.5 h-3.5 xs:w-4 xs:h-4 text-purple-400 group-hover/btn:text-purple-300 transition-colors" />
                        <span>البورتفوليو</span>
                    </a>
                )}
            </div>
        </motion.div>
    );
};

export default DeveloperCard;
