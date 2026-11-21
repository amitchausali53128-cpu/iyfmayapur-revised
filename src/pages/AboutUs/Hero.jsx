import { motion } from "motion/react";
import { cloudinaryAsset } from "../../lib/cloudinary";

const heroVideo = cloudinaryAsset("AboutUs/heroVideo.mp4");
const kirtanImg = cloudinaryAsset("AboutUs/heroimages/IMG-20260328-WA0012.jpg");
const festivalImg = cloudinaryAsset("AboutUs/heroimages/part1 2026-11-04 at 17.34.09.jpeg");
const wisdomImg = cloudinaryAsset("AboutUs/heroimages/Part2 2026-11-04 at 17.34.04.jpeg");

export default function Hero() {
  const handleExploreCenters = () => {
    const centersSection = document.getElementById("our-centers");
    if (centersSection) {
      centersSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-[95vh] lg:min-h-screen w-full overflow-hidden bg-stone-950 text-white flex items-center justify-center pt-14 pb-28 sm:pt-16 sm:pb-32 lg:pt-16 lg:pb-36">
      {/* ====================================================
          BACKGROUND VIDEO
          ==================================================== */}
      <video
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover object-center pointer-events-none"
      >
        <source src={heroVideo} type="video/mp4" />
      </video>

      {/* ====================================================
          ATMOSPHERIC GRADIENT & CONTRAST OVERLAYS
          ==================================================== */}
      {/* Deep directional gradient for strong text legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-stone-950/92 via-stone-950/75 to-stone-900/60" />

      {/* Top subtle fade from navbar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-stone-950/80 to-transparent" />

      {/* Warm ambient golden glow accents */}
      <div className="pointer-events-none absolute -top-16 left-1/4 h-80 w-80 rounded-full bg-amber-500/20 blur-[120px]" />
      <div className="pointer-events-none absolute top-1/3 right-10 h-72 w-72 rounded-full bg-yellow-400/15 blur-[100px]" />

      {/* ====================================================
          BOTTOM BOUNDARY BLEND (Dissolves into Our Inspiration)
          ==================================================== */}
      {/* Multi-stop cream fade blending directly into #FFFDF9 - kept low so it doesn't wash out buttons */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 sm:h-40 md:h-52 bg-gradient-to-t from-[#FFFDF9] via-[#FFFDF9]/80 via-40% to-transparent z-20" />

      {/* Soft warm diffusion glow along the bottom seam */}
      <div className="pointer-events-none absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-36 w-full max-w-3xl rounded-full bg-amber-200/30 blur-[90px] z-20" />

      {/* ====================================================
          MAIN CONTENT GRID (Shifted upward for optimal balance)
          ==================================================== */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center -translate-y-3 sm:-translate-y-6 lg:-translate-y-10">
        {/* ==================================================
            LEFT COLUMN: TYPOGRAPHY & BRANDING
            ================================================== */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
          {/* Eyebrow Pill */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 backdrop-blur-md mb-4 sm:mb-5 shadow-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.25em] text-amber-300">
              ISKCON Youth Forum
            </span>
            <span className="text-amber-400 text-xs">✦</span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.8,
              delay: 0.15,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-6xl xl:text-7xl font-bold leading-[1.06] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)]"
          >
            One mission,
            <br />
            <span className="italic font-normal bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-200 bg-clip-text text-transparent drop-shadow-sm">
              many communities
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-4 sm:mt-5 text-sm sm:text-base md:text-lg text-stone-200/90 leading-relaxed max-w-xl font-normal drop-shadow-md"
          >
            IYF connects young people through spiritual growth, meaningful
            friendships, devotional learning, and impactful service in Mayapur
            and beyond.
          </motion.p>

          {/* Action Button & Feature Chips */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.7,
              delay: 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-4 z-30"
          >
            <button
              onClick={handleExploreCenters}
              className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-500 to-amber-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_25px_rgba(0,0,0,0.5),0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_12px_30px_rgba(0,0,0,0.6),0_0_25px_rgba(245,158,11,0.55)] hover:from-amber-400 hover:to-amber-500 transition-all duration-300 active:scale-95 cursor-pointer"
            >
              <span>Explore Centers</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </button>

            <div className="flex items-center gap-2 text-xs text-stone-200 font-medium">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-900/70 backdrop-blur-md border border-white/20 shadow-md">
                <span className="text-amber-400">✦</span> Youth Sangha
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-stone-900/70 backdrop-blur-md border border-white/20 shadow-md">
                <span className="text-amber-400">✦</span> Vedic Wisdom
              </span>
            </div>
          </motion.div>
        </div>

        {/* ==================================================
            RIGHT COLUMN: ENLARGED FLOATING IMAGES
            ================================================== */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.9,
              delay: 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative w-full max-w-md sm:max-w-lg lg:max-w-none h-[400px] sm:h-[480px] lg:h-[560px] xl:h-[620px] flex items-center justify-center"
          >
            {/* Background glowing halo */}
            <div className="pointer-events-none absolute inset-4 rounded-full bg-amber-400/20 blur-3xl -z-10" />

            {/* CARD 1: Top Right - Kirtan / Soulful Gathering */}
            <motion.div
              animate={{
                y: [0, -9, 0],
                rotate: [3, 4, 3],
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              whileHover={{ scale: 1.05, rotate: 0, zIndex: 30 }}
              className="absolute -top-2 sm:top-0 right-0 sm:right-2 lg:-right-4 w-52 sm:w-68 md:w-76 lg:w-84 xl:w-96 aspect-[16/10] rounded-2xl overflow-hidden border-2 border-white/40 bg-stone-900/70 shadow-[0_25px_50px_rgba(0,0,0,0.55)] backdrop-blur-sm transition-all duration-300 cursor-pointer group"
            >
              <img
                src={kirtanImg}
                alt="Youth Kirtan Sangha"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3.5 right-3.5 text-white text-[11px] sm:text-xs font-medium pointer-events-none">
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold drop-shadow">
                  <span>✦</span> Kirtan & Sangha
                </span>
              </div>
            </motion.div>

            {/* CARD 2: Center Left - Festival & Large Gathering (The Main Hero Card) */}
            <motion.div
              animate={{
                y: [0, 9, 0],
                rotate: [-3, -2, -3],
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
              whileHover={{ scale: 1.05, rotate: 0, zIndex: 30 }}
              className="absolute top-16 sm:top-20 lg:top-24 -left-2 sm:left-0 lg:-left-6 z-10 w-60 sm:w-80 md:w-92 lg:w-[410px] xl:w-[470px] aspect-[16/10] rounded-2xl overflow-hidden border-2 border-amber-300/60 bg-stone-900/70 shadow-[0_30px_60px_rgba(0,0,0,0.65),0_0_30px_rgba(245,158,11,0.25)] backdrop-blur-sm transition-all duration-300 cursor-pointer group"
            >
              <img
                src={festivalImg}
                alt="Youth Festivals"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-amber-500/90 backdrop-blur-md text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-white shadow-md">
                Mayapur
              </div>
              <div className="absolute bottom-3.5 left-4 right-4 text-white pointer-events-none">
                <p className="text-xs sm:text-sm font-bold tracking-wide flex items-center gap-1.5 text-amber-200 drop-shadow">
                  <span>✦</span> Youth Festivals
                </p>
                <p className="text-[10px] sm:text-[11px] text-stone-200 line-clamp-1 mt-0.5 font-medium drop-shadow">
                  Uniting hundreds in devotion & joyful service
                </p>
              </div>
            </motion.div>

            {/* CARD 3: Bottom Right - Seminar & Wisdom Training */}
            <motion.div
              animate={{
                y: [0, -8, 0],
                rotate: [2, 1, 2],
              }}
              transition={{
                duration: 6.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1,
              }}
              whileHover={{ scale: 1.05, rotate: 0, zIndex: 30 }}
              className="absolute bottom-1 sm:bottom-3 right-1 sm:right-3 lg:-right-1 z-20 w-52 sm:w-68 md:w-76 lg:w-84 xl:w-92 aspect-[4/3] rounded-2xl overflow-hidden border-2 border-white/40 bg-stone-900/70 shadow-[0_25px_50px_rgba(0,0,0,0.6)] backdrop-blur-sm transition-all duration-300 cursor-pointer group"
            >
              <img
                src={wisdomImg}
                alt="Vedic Wisdom & Learning"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-108"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-3 left-3.5 right-3.5 text-white text-[11px] sm:text-xs font-medium pointer-events-none">
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-semibold drop-shadow">
                  <span>✦</span> Wisdom & Guidance
                </span>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
