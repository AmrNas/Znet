import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import DownloadSection from './components/DownloadSection';
import DeveloperCard from './components/DeveloperCard';
import Footer from './components/Footer';
import './index.css';

const developers = [
    {
        name: "المهندس مؤنس مزهر",
        role: "Backend - هندسة برمجيات",
        phone: "+963 998 025 766",
        portfolio: "https://www.moonesmezher.com",
        image: "/assets/Moones.jpg",
        specialty: "Software Engineer"
    },
    {
        name: "المهندس عمرو نصر",
        role: "Frontend - هندسة ذكاء اصطناعي",
        phone: "+963 992 362 230",
        portfolio: "https://drive.google.com/file/d/1-_mZgtw9dEp3moF04SzLdo4lagnrIdOf/view?usp=sharing",
        image: "/assets/Amr.jpg",
        specialty: "AI Engineer"
    }
];

function App() {
    return (
        <div className="min-h-screen bg-gradient-animated text-white overflow-hidden scroll-smooth font-[Tajawal]">
            <Navbar />
            <Hero />

            <main className="relative z-10">
                <Features />

                <div className="section-divider max-w-5xl mx-auto" />

                <DownloadSection />

                <div className="section-divider max-w-5xl mx-auto" />

                {/* Developers Section */}
                <section id="developers" className="relative py-14 sm:py-28 overflow-hidden">
                    {/* Background accents */}
                    <div className="absolute top-1/3 right-0 w-[300px] h-[300px] bg-purple-900/10 rounded-full blur-[100px] translate-x-1/2 pointer-events-none" />

                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        {/* Section Header */}
                        <div className="text-center mb-10 sm:mb-20">
                            <span className="inline-block px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-sm font-medium mb-5">
                                من نحن
                            </span>

                            <h2 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold mb-5">
                                <span className="text-white">فريق </span>
                                <span className="text-transparent bg-clip-text bg-gradient-to-l from-cyan-400 to-purple-400">التطوير</span>
                            </h2>

                            <p className="text-base sm:text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">
                                فريق متخصص من المهندسين يعمل بشغف لتقديم أفضل أدوات إدارة لوكلاء الشبكة
                            </p>
                        </div>

                        {/* Cards */}
                        <div className="flex flex-wrap justify-center gap-3 xs:gap-4 sm:gap-8 lg:gap-10">
                            {developers.map((dev, index) => (
                                <DeveloperCard key={index} {...dev} index={index} />
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default App;
