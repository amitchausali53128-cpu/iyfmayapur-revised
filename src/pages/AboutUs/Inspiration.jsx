import { motion } from "motion/react";
import { cloudinaryAsset } from "../../lib/cloudinary";

const prabhupadaImg = cloudinaryAsset("prabhupada2.jpg");
const jpsImg = cloudinaryAsset("jps.png");

export default function Inspiration() {
  return (
    <section className="relative w-full overflow-hidden bg-[#FFFDF9] px-4 py-16 sm:px-6 sm:py-20 lg:px-12 lg:py-24">
      {/* ====================================================
          AMBIENT BACKGROUND GLOWS
          ==================================================== */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-amber-200/20 blur-[130px]" />
      <div className="pointer-events-none absolute top-12 left-10 h-64 w-64 rounded-full bg-yellow-200/15 blur-[90px]" />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* ====================================================
              LEFT COLUMN: CLEAN, READABLE WRITEUP (NO EXTRA TEXT)
              ==================================================== */}
          <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="mb-4 flex items-center justify-center gap-2.5 lg:justify-start"
            >
              <span className="h-px w-8 bg-amber-500/60" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-700">
                Our Inspiration
              </span>
              <span className="h-px w-8 bg-amber-500/60 lg:hidden" />
            </motion.div>

            {/* Heading */}
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-stone-900 leading-[1.08]"
            >
              Our{" "}
              <span className="font-normal italic text-amber-600">
                Inspiration
              </span>
            </motion.h2>

            {/* Sacred Quote */}
            <motion.blockquote
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-6 max-w-xl border-l-2 border-amber-400/80 pl-4 font-serif text-base sm:text-lg italic leading-relaxed text-stone-800 text-left"
            >
              “You are the young generation; you are the flower of your country
              and society. Practice this most sublime system, Krsna
              consciousness. Be happy and make others happy. This is the real
              mission of life.”
            </motion.blockquote>

            {/* Attribution */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mt-4 pl-4 text-left"
            >
              <p className="font-serif text-sm sm:text-base font-semibold text-stone-900">
                — His Divine Grace A.C. Bhaktivedanta Swami Prabhupada
              </p>
            </motion.div>

            {/* Simple Divider */}
            <div className="mt-6 flex items-center justify-center gap-3 lg:justify-start">
              <span className="h-px w-14 bg-stone-300" />
              <span className="text-xs text-amber-500">✦</span>
              <span className="h-px w-14 bg-stone-300" />
            </div>
          </div>

          {/* ====================================================
              RIGHT COLUMN: PHOTO COMPOSITION
              - Desktop: Maharaj on the left, Prabhupada on the right
              - Mobile: Maharaj centered in front, Prabhupada centered in background
              - Nametags placed over each photo without overlapping
              ==================================================== */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="relative w-full max-w-md sm:max-w-lg lg:max-w-none mx-auto h-[440px] sm:h-[500px] lg:h-[560px] flex items-center justify-center">
              {/* Golden Aura Glow */}
              <div className="pointer-events-none absolute inset-0 rounded-full bg-amber-300/20 blur-3xl" />

              {/* SRILA PRABHUPADA (Background) */}
              {/* Mobile: Centered horizontally. Desktop: Right side */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-0 left-1/2 -translate-x-1/2 lg:left-auto lg:right-0 lg:translate-x-0 h-full flex items-start justify-center lg:justify-end pointer-events-none z-0"
              >
                {/* Nametag over Prabhupada's photo */}
                <div className="absolute top-2 right-2 sm:top-3 sm:right-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-amber-300/80 shadow-md text-[11px] font-serif text-stone-900 pointer-events-none">
                  <span className="text-amber-500 font-bold text-xs">✦</span>
                  <span className="font-bold text-amber-950">Srila Prabhupada</span>
                </div>

                <img
                  src={prabhupadaImg}
                  alt="Srila Prabhupada"
                  className="h-[350px] sm:h-[420px] lg:h-[520px] xl:h-[550px] w-auto object-contain object-top drop-shadow-[0_20px_40px_rgba(180,120,20,0.18)]"
                  style={{
                    maskImage:
                      "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 0%, black 78%, transparent 100%)",
                  }}
                />
              </motion.div>

              {/* HH JAYAPATAKA SWAMI MAHARAJ (Foreground) */}
              {/* Mobile: Centered horizontally. Desktop: Left side so Prabhupada's face is uncovered */}
              <motion.div
                initial={{ opacity: 0, y: 30, scale: 0.92 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{
                  duration: 1.1,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="absolute bottom-0 sm:bottom-2 left-1/2 -translate-x-1/2 lg:left-0 lg:translate-x-0 xl:left-4 lg:bottom-6 z-10 flex flex-col items-center"
              >
                {/* Rotating dashed sacred mandala behind Maharaj */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                  className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-48 w-48 sm:h-56 sm:w-56 lg:h-64 lg:w-64 rounded-full border border-dashed border-amber-400/40"
                />

                {/* Radiant golden halo */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-40 w-40 sm:h-48 sm:w-48 lg:h-56 lg:w-56 rounded-full bg-amber-400/25 blur-2xl -z-10" />

                {/* Maharaj Cutout with gentle floating motion */}
                <motion.img
                  src={jpsImg}
                  alt="HH Jayapataka Swami Maharaj"
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="h-50 sm:h-48 md:h-52 lg:h-74 xl:h-85 w-auto object-contain drop-shadow-[0_20px_35px_rgba(180,120,20,0.22)]"
                  style={{
                    maskImage:
                      "linear-gradient(to bottom, black 0%, black 82%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(to bottom, black 0%, black 82%, transparent 100%)",
                  }}
                />

                {/* Nametag over Maharaj's photo */}
                <div className="absolute bottom-1 sm:bottom-2 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 backdrop-blur-md border border-amber-300/80 shadow-md text-[11px] font-serif text-stone-900 whitespace-nowrap pointer-events-none">
                  <span className="text-amber-500 font-bold text-xs">✦</span>
                  <span className="font-bold text-amber-950">HH Jayapataka Swami</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================
          BOTTOM DECORATIVE TRANSITION DIVIDER
          ==================================================== */}
      <div className="mt-16 sm:mt-20 flex items-center justify-center gap-3 opacity-60">
        <span className="h-px w-20 bg-gradient-to-r from-transparent to-amber-400" />
        <span className="text-xs text-amber-500">✦</span>
        <span className="h-px w-20 bg-gradient-to-l from-transparent to-amber-400" />
      </div>
    </section>
  );
}
