import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Shield, Headphones, BarChart3, CreditCard, Users } from 'lucide-react';

const features = [
    {
        icon: Users,
        title: 'إدارة المشتركين',
        description: 'أضف وعدّل وتابع جميع مشتركيك من مكان واحد مع عرض تفصيلي لحالة كل اشتراك',
        iconColor: '#818cf8',
        bg: 'bg-indigo-500/10',
        border: 'group-hover:border-indigo-500/30',
    },
    {
        icon: CreditCard,
        title: 'تحصيل المدفوعات',
        description: 'سجّل المدفوعات بسرعة وتابع المبالغ المحصّلة والمتبقية لكل مشترك بدقة',
        iconColor: '#4ade80',
        bg: 'bg-green-500/10',
        border: 'group-hover:border-green-500/30',
    },
    {
        icon: BarChart3,
        title: 'تقارير فورية',
        description: 'احصل على تقارير تفصيلية عن أدائك وتحصيلاتك وتسوياتك المالية لحظة بلحظة',
        iconColor: '#f472b6',
        bg: 'bg-pink-500/10',
        border: 'group-hover:border-pink-500/30',
    },
    {
        icon: Zap,
        title: 'سرعة الأداء',
        description: 'واجهة سريعة وسلسة تمكّنك من إنجاز مهامك بأقل وقت ممكن دون تأخير',
        iconColor: '#facc15',
        bg: 'bg-yellow-500/10',
        border: 'group-hover:border-yellow-500/30',
    },
    {
        icon: Shield,
        title: 'أمان وخصوصية',
        description: 'بيانات مشتركيك محمية بالكامل مع نظام صلاحيات متقدم لكل وكيل',
        iconColor: '#22d3ee',
        bg: 'bg-cyan-500/10',
        border: 'group-hover:border-cyan-500/30',
    },
    {
        icon: Headphones,
        title: 'دعم فني متواصل',
        description: 'فريق دعم فني متخصص جاهز لمساعدتك في أي استفسار أو مشكلة تواجهك',
        iconColor: '#a78bfa',
        bg: 'bg-purple-500/10',
        border: 'group-hover:border-purple-500/30',
    },
];

const Features = () => {
    return (
        <section id="features" className="relative py-14 sm:py-28 overflow-hidden">
            {/* Background accents */}
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />
            <div className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-purple-900/10 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            <div className="absolute top-1/3 left-0 w-[300px] h-[300px] bg-cyan-900/10 rounded-full blur-[100px] -translate-x-1/2 pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                {/* Section Header */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-100px' }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-10 sm:mb-20"
                >
                    <motion.span
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        className="inline-block px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium mb-5"
                    >
                        لماذا Znet Starlink؟
                    </motion.span>

                    <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-5">
                        <span className="text-white">أدوات </span>
                        <span className="text-transparent bg-clip-text bg-gradient-to-l from-cyan-400 to-purple-400">احترافية للوكلاء</span>
                    </h2>

                    <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
                        كل ما يحتاجه الوكيل لإدارة عمله بكفاءة في تطبيق واحد
                    </p>
                </motion.div>

                {/* Features Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 xs:gap-4 sm:gap-6 lg:gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 40 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-50px' }}
                            transition={{ duration: 0.5, delay: index * 0.1 }}
                            className={`group relative glass-card p-4 xs:p-5 sm:p-8 cursor-default ${feature.border}`}
                        >
                            {/* Hover gradient bg */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-3xl" />

                            {/* Icon */}
                            <div className={`relative w-10 h-10 xs:w-12 xs:h-12 sm:w-16 sm:h-16 ${feature.bg} rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-6`}>
                                <feature.icon className="w-5 h-5 xs:w-6 xs:h-6 sm:w-8 sm:h-8" style={{ color: feature.iconColor }} />
                            </div>

                            {/* Text */}
                            <h3 className="text-sm xs:text-base sm:text-2xl font-bold text-white mb-1.5 sm:mb-3 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-gray-300 transition-all duration-300">
                                {feature.title}
                            </h3>
                            <p className="text-xs sm:text-base text-gray-400 leading-relaxed hidden xs:block">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
