
import { ArrowRight, Clock3, Sunrise } from "lucide-react";
import { motion } from "motion/react";
import { cloudinaryAsset } from "../../lib/cloudinary";

const japaImage = cloudinaryAsset("assets/japa.png");

export default function Japa() {
  const JAPA_URL =
    "https://us02web.zoom.us/j/81954308510?pwd=XbxfwuwEZd7aFtL3FMZXvWC93uo9rI.1";

  const mantra = [
    "Hare Krishna","Hare Krishna",
    "Krishna Krishna","Hare Hare",
    "Hare Rama","Hare Rama",
    "Rama Rama","Hare Hare",
  ];

  const fadeUp = (delay = 0) => ({
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-40px" },
    transition: { duration: 0.6, delay },
  });

  return (
    <section className="mx-auto w-full pt-20">
      <motion.div
        {...fadeUp()}
        className="relative isolate overflow-hidden rounded border border-white/20 bg-[#6600ff] p-8 text-white sm:p-12"
      >
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={japaImage}
            alt=""
            className="h-full w-full object-cover object-top"
          />
        </div>

        {/* Gradient Overlay */}
        <div className="absolute inset-0 z-[1] bg-gradient-to-r from-black/85 to-white/10" />

        {/* Yellow Ambient Glow */}
        <motion.div
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="pointer-events-none absolute -bottom-16 right-8 z-[2] h-56 w-56 rounded-full bg-yellow-200/30 blur-[80px]"
        />

        {/* Main Layout */}
        <div className="relative z-10 flex flex-col justify-between gap-12 lg:flex-row lg:items-center lg:gap-8">

          {/* Left Content */}
          <div className="w-full lg:w-[55%]">
            <p className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] text-yellow-300 sm:text-xs">
              <span className="block h-0.5 w-10 bg-yellow-300" />
              Daily · Every morning
            </p>

            <h2 className="font-serif text-4xl font-light leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Join Every Morning
              <br />
              <span className="italic text-yellow-300">Japa</span>
            </h2>

            <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/30 bg-orange-400 px-5 py-2.5">
              <Clock3 size={18} className="text-black" />
              <span className="font-semibold tracking-wide text-black sm:text-lg">
                4:30 am – 6:30 am
              </span>
            </div>

            <p className="mt-6 max-w-xl font-inter leading-relaxed text-white sm:text-lg">
              Begin your day in the calm of the brahma-muhūrta. Chant together
              in a focused, supportive group and carry that peace through the
              rest of your day.
            </p>

            <motion.a
              href={JAPA_URL}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{
                scale: 1.03,
                boxShadow: "0 12px 35px rgba(249,115,22,0.4)",
              }}
              whileTap={{ scale: 0.98 }}
              className="mt-8 inline-flex items-center gap-2.5 rounded-full bg-orange-400 px-7 py-3.5 text-sm font-semibold tracking-wide text-black shadow-lg shadow-black/30"
            >
              <Sunrise size={18} />
              Join Morning Japa
              <ArrowRight size={16} />
            </motion.a>
          </div>

          {/* Right Side - Mahamantra */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, delay: 0.3 }}
            className="w-full text-center lg:w-[45%] lg:text-right"
          >
            <div className="space-y-1 font-serif text-2xl font-light italic leading-relaxed text-yellow-200 drop-shadow-lg sm:text-3xl md:text-4xl lg:text-3xl xl:text-4xl">
              {mantra.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </motion.div>

        </div>
      </motion.div>
    </section>
  );
}
