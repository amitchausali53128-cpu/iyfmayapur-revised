import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  MessageCircle,
  Radio,
  Sparkles,
  Sunrise,
  Users,
  Video,
} from "lucide-react";
import { cloudinaryAsset } from "../lib/cloudinary";

const heroBg = cloudinaryAsset("image.png");
const krishna1 = cloudinaryAsset("krishna-1.png");
const krishna2 = cloudinaryAsset("krishna-2.jpg");
const krishna3 = cloudinaryAsset("krishna-3.jpg");
const krishna4 = cloudinaryAsset("krishna-4.jpg");

/* ------------------------------------------------------------------ */
/* Edit these                                                          */
/* ------------------------------------------------------------------ */
const ZOOM_URL = "https://us02web.zoom.us/j/87302558829?pwd=LpC1qaoOdEQAWdYCSp9DLjdWuecEBs.1"; // Bhagavatam class link
const JAPA_URL = "https://us02web.zoom.us/j/81954308510?pwd=XbxfwuwEZd7aFtL3FMZXvWC93uo9rI.1"; // Morning Japa joining link
const YOUTUBE_URL = "https://www.youtube.com/@IYFSridhamMayapur"; // Youtube link

/*
  Palette
  black  #0a0a0f   blue  #2563eb / #1d4ed8   orange  #f97316   white  #ffffff
*/
const serif = "font-serif";

const orangeButton =
  "inline-flex items-center gap-2.5 rounded-full bg-linear-to-r from-orange-500 to-orange-400 px-7 py-3.5 text-sm font-semibold tracking-wide text-white shadow-lg shadow-orange-500/30";
const outlineButton =
  "inline-flex items-center gap-2.5 rounded-full border-2 border-white/70 px-7 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-white hover:text-[#0a0a0f]";

const particles = [
  { left: "6%", top: "20%", size: 4, delay: 0, color: "bg-orange-500" },
  { left: "22%", top: "70%", size: 6, delay: 1, color: "bg-blue-500" },
  { left: "40%", top: "28%", size: 4, delay: 2, color: "bg-orange-500" },
  { left: "58%", top: "75%", size: 4, delay: 0.5, color: "bg-blue-500" },
  { left: "74%", top: "22%", size: 6, delay: 1.5, color: "bg-orange-500" },
  { left: "90%", top: "60%", size: 4, delay: 2.5, color: "bg-blue-500" },
];

const schedule = [
  { icon: CalendarDays, label: "Class days", value: "Monday to Saturday", tone: "blue" },
  { icon: Clock3, label: "Class time", value: "8:30 – 9:15 pm IST", tone: "blue" },
  { icon: Sunrise, label: "Morning Japa", value: "4:30 – 6:30 am daily", tone: "orange" },
];

const infoCards = [
  {
    icon: BookOpen,
    title: "What you will learn?",
    points: [
      "The timeless wisdom of the Śrīmad-Bhāgavatam, explained simply",
      "Practical ways to apply spiritual principles in daily life",
      "Clarity on purpose, relationships, stress and decision-making",
    ],
  },
  {
    icon: GraduationCap,
    title: "From whom you will learn?",
    points: [
      "Experienced devotee-speakers from IYF Mayapur",
      "Teachers who live and practise what they share",
      "Open Q&A so your questions are answered",
    ],
  },
  {
    icon: Video,
    title: "How to join?",
    points: [
      "Register once on Zoom using the button above",
      "Join the WhatsApp community for reminders and links",
      "Log in at 8:30 pm IST, Monday to Saturday",
    ],
  },
];

const highlights = [
  { title: "Free", text: "No payment, no card", icon: Sparkles },
  { title: "Live", text: "Online & interactive", icon: Radio },
  { title: "For all youths", text: "Student or job holder, you are welcome", icon: Users },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.6, delay },
});

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */
export default function Free() {
  return (
    <div className="overflow-x-hidden bg-white font-sans text-[#0a0a0f]">
      
{/* ============================== HERO ============================== */}
<section className="relative isolate min-h-[650px] overflow-hidden bg-[#020617] px-5 py-14 text-white sm:px-8 lg:min-h-[700px] lg:py-16">

  {/* Background */}
  <div
    className="absolute inset-0 -z-10 bg-cover bg-center"
    style={{ backgroundImage: `url("${heroBg}")` }}
  />
  <div className="absolute inset-0 -z-10 bg-[#020617]/75" />

  {/* Ambient glow */}
  <div className="absolute -right-20 top-10 -z-10 h-96 w-96 rounded-full bg-blue-600/30 blur-[120px]" />
  <div className="absolute -bottom-20 left-0 -z-10 h-72 w-72 rounded-full bg-orange-500/20 blur-[110px]" />

  {/* Floating particles */}
  {particles.map((p, i) => (
    <motion.span
      key={i}
      className={`absolute z-0 rounded-full ${p.color}`}
      style={{
        left: p.left,
        top: p.top,
        width: p.size,
        height: p.size,
      }}
      animate={{
        y: [0, -16, 0],
        opacity: [0.2, 0.9, 0.2],
        scale: [1, 1.5, 1],
      }}
      transition={{
        duration: 3 + i * 0.3,
        delay: p.delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    />
  ))}

  <div className="relative z-10 mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-4">

    {/* LEFT CONTENT */}
    <motion.div
  initial={{ opacity: 0, y: 65 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{
    duration: 1.1,
    delay: 0.2,
    ease: [0.22, 1, 0.36, 1],
  }}
  className="relative z-20 flex flex-col items-start text-left"
>

      {/* Schedule badge */}
      <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-full border border-orange-500/50 bg-orange-500/10 px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-orange-300 sm:text-xs">
        <span>Free Sessions</span>
        <span className="h-3 w-px bg-orange-300/50" />
        <span>Monday – Saturday</span>
        <span className="h-3 w-px bg-orange-300/50" />
        <span>8:30 PM IST</span>
      </div>

      {/* Main heading */}
      <motion.h1
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className={`${serif} text-4xl font-light leading-[1.08] tracking-tight sm:text-5xl md:text-6xl lg:text-6xl`}
      >
        Śrīmad-Bhāgavatam
        <br />
        <span className="italic text-yellow-500">Class</span>
      </motion.h1>

      {/* Decorative divider */}
      <div className="my-5 flex items-center gap-3">
        <div className="h-px w-14 bg-blue-500" />
        <div className="h-2 w-2 rotate-45 bg-orange-500" />
        <div className="h-px w-14 bg-blue-500" />
      </div>

      {/* Intro */}
      <p className="max-w-xl md:text-xl leading-relaxed text-white/80 sm:text-base">
        ✦ Learn through the timeless commentaries and purports
            of our previous Ācāryas, and discover the deeper
            meaning of the Śrīmad-Bhāgavatam.
      </p>
      <p className="max-w-xl md:text-xl leading-relaxed text-white/80 sm:text-base">
        ✦ Monday to Saturday, <strong>8:30 – 9:15 pm IST</strong>
      </p>
     
      {/* Action buttons */}
      <div className="mt-6 flex w-full flex-wrap items-center gap-3">

        <motion.a
          href={ZOOM_URL}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-2 rounded-full bg-linear-to-r from-orange-500 to-orange-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/30"
        >
          <Video size={17} />
          Join on Zoom
          <ArrowRight size={15} />
        </motion.a>

        <motion.a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="inline-flex items-center gap-2 rounded-full border border-white/60 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white hover:text-[#0a0a0f]"
        >
          <Radio size={17} />
          YouTube Channel
          <ArrowRight size={15} />
        </motion.a>

      </div>

      <p className="mt-5 text-xs font-medium tracking-wide text-orange-300">
        ✦ Free • Live • Open to All Youths
      </p>

    </motion.div>


    {/* RIGHT SIDE - FOUR FLOATING KRISHNA IMAGE CARDS */}
<motion.div
  initial={{ opacity: 0, x: 45, scale: 0.9 }}
  animate={{ opacity: 1, x: 0, scale: 1 }}
  transition={{ duration: 1.2, delay: 0.35, ease: "easeOut" }}
  className="relative flex h-[400px] items-center justify-center sm:h-[520px] lg:h-[600px]"
>
  {/* Ambient glow */}
  <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/30 blur-[100px] sm:h-[450px] sm:w-[450px]" />

  <div className="absolute bottom-10 left-1/2 h-24 w-72 -translate-x-1/2 rounded-full bg-orange-500/20 blur-[70px]" />

  {/* Decorative golden circle */}
  <div className="absolute left-1/2 top-1/2 h-[310px] w-[310px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-yellow-400/20 sm:h-[440px] sm:w-[440px]" />

  {/* Four image cards */}
  <div className="relative z-10 grid w-full max-w-[480px] grid-cols-2 gap-4 px-5 sm:gap-6">

    {/* Card 1 */}
    <motion.div
      animate={{ y: [0, -12, 0], rotate: [-4, -2, -4] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-yellow-400/40 bg-gradient-to-br from-blue-900/90 to-indigo-950/90 p-2 shadow-2xl shadow-blue-500/20"
    >
      <div className="flex h-full items-center justify-center overflow-hidden rounded-[21px] bg-white/5">
        <img
          src={krishna1}
          alt="Lord Krishna"
          className="h-full w-full object-cover drop-shadow-[0_10px_20px_rgba(250,204,21,0.2)]"
        />
      </div>
      
    </motion.div>

    {/* Card 2 */}
    <motion.div
      animate={{ y: [0, 12, 0], rotate: [4, 2, 4] }}
      transition={{ duration: 5.5, delay: 0.5, repeat: Infinity, ease: "easeInOut" }}
      className="relative mt-9 aspect-[4/5] overflow-hidden rounded-[28px] border border-orange-300/40 bg-gradient-to-br from-orange-950/90 to-[#3b160e] p-2 shadow-2xl shadow-orange-500/20 sm:mt-12"
    >
      <div className="flex h-full items-center justify-center overflow-hidden rounded-[21px] bg-white/5">
        <img
          src={krishna2}
          alt="Lord Krishna"
          className="h-full w-full object-cover drop-shadow-[0_10px_20px_rgba(251,146,60,0.25)]"
        />
      </div>
    </motion.div>

    {/* Card 3 */}
    <motion.div
      animate={{ y: [0, 12, 0], rotate: [-3, -1, -3] }}
      transition={{ duration: 6, delay: 0.8, repeat: Infinity, ease: "easeInOut" }}
      className="relative -mt-7 aspect-[4/5] overflow-hidden rounded-[28px] border border-orange-300/40 bg-gradient-to-br from-orange-950/90 to-amber-950/90 p-2 shadow-2xl shadow-orange-500/20 sm:-mt-10"
    >
      <div className="flex h-full items-center justify-center overflow-hidden rounded-[21px] bg-white/5">
        <img
          src={krishna3}
          alt="Lord Krishna"
          className="h-full w-full object-cover drop-shadow-[0_10px_20px_rgba(251,146,60,0.25)]"
        />
      </div>
      
    </motion.div>

    {/* Card 4 */}
    <motion.div
      animate={{ y: [0, -12, 0], rotate: [3, 1, 3] }}
      transition={{ duration: 5.8, delay: 1, repeat: Infinity, ease: "easeInOut" }}
      className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-yellow-400/40 bg-gradient-to-br from-blue-900/90 to-indigo-950/90 p-2 shadow-2xl shadow-blue-500/20"
    >
      <div className="flex h-full items-center justify-center overflow-hidden rounded-[21px] bg-white/5">
        <img
          src={krishna4}
          alt="Lord Krishna"
          className="h-full w-full object-cover drop-shadow-[0_10px_20px_rgba(250,204,21,0.2)]"
        />
      </div>
    </motion.div>

  </div>

  {/* Floating decorative particles */}
  <motion.div
    animate={{ y: [0, -15, 0], opacity: [0.4, 1, 0.4] }}
    transition={{ duration: 3, repeat: Infinity }}
    className="absolute right-5 top-10 h-3 w-3 rounded-full bg-yellow-300 shadow-[0_0_20px_#facc15]"
  />

  <motion.div
    animate={{ y: [0, 15, 0], opacity: [0.3, 1, 0.3] }}
    transition={{ duration: 4, repeat: Infinity }}
    className="absolute bottom-16 left-2 h-2 w-2 rounded-full bg-orange-400 shadow-[0_0_20px_#fb923c]"
  />

</motion.div>

  </div>

  {/* Bottom decorative line */}
  <div className="absolute bottom-0 left-0 h-1 w-full bg-linear-to-r from-blue-600 via-orange-500 to-blue-600" />

</section>


      
    </div>
  );
}

{/* ============================ SCHEDULE (white card) ============= */}
      {/* <section className="relative z-10 mx-auto -mt-10 w-[min(1100px,calc(100%-40px))]">
        <motion.div
          {...fadeUp()}
          className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_30px_60px_-25px_rgba(10,10,15,0.45)] md:grid-cols-3"
        >
          {schedule.map(({ icon: Icon, label, value, tone }) => (
            <div
              key={label}
              className="flex items-center gap-4 px-6 py-6 not-first:border-t not-first:border-slate-200 md:not-first:border-l md:not-first:border-t-0"
            >
              <span
                className={`grid h-12 w-12 flex-none place-items-center rounded-full text-white shadow-md ${tone === "orange"
                    ? "bg-linear-to-br from-orange-500 to-orange-400 shadow-orange-500/30"
                    : "bg-linear-to-br from-blue-700 to-blue-500 shadow-blue-600/30"
                  }`}
              >
                <Icon size={20} />
              </span>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {label}
                </p>
                <p className={`${serif} text-xl font-semibold leading-tight text-[#0a0a0f] sm:text-2xl`}>
                  {value}
                </p>
              </div>
            </div>
          ))}
        </motion.div>
      </section> */}

      {/* ============================ MORNING JAPA (black) ============== */}


      {/* ============================ INFO CARDS (white) ================ */}
      {/* <section className="mx-auto w-[min(1240px,calc(100%-40px))] pb-8 pt-20">
        <motion.div {...fadeUp()} className="mb-12 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-orange-500">
            About the class
          </p>
          <h2 className={`${serif} mt-3 text-4xl font-light leading-tight tracking-tight text-[#0a0a0f] md:text-5xl`}>
            Everything you need to <em className="italic text-blue-600">know.</em>
          </h2>
        </motion.div>

        <div className="grid gap-7 md:grid-cols-3">
          {infoCards.map(({ icon: Icon, title, points }, index) => (
            <motion.article
              key={title}
              {...fadeUp(index * 0.1)}
              className="group relative overflow-hidden rounded-3xl border border-slate-200 border-t-4 border-t-blue-600 bg-white p-7 transition duration-500 hover:-translate-y-2 hover:border-t-orange-500 hover:shadow-[0_34px_60px_-30px_rgba(37,99,235,0.5)]"
            >
              <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-500/10 blur-2xl transition duration-500 group-hover:bg-orange-500/25" />

              <span className="relative mb-5 grid h-12 w-12 place-items-center rounded-full bg-[#0a0a0f] text-orange-400 transition duration-500 group-hover:bg-blue-600 group-hover:text-white">
                <Icon size={22} />
              </span>

              <h3 className={`${serif} relative mb-4 text-3xl font-semibold leading-tight text-[#0a0a0f]`}>
                {title}
              </h3>

              <ul className="relative space-y-3">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm leading-relaxed text-slate-600">
                    <span className="mt-2 h-1.5 w-1.5 flex-none rotate-45 bg-orange-500" />
                    {point}
                  </li>
                ))}
              </ul>
            </motion.article>
          ))}
        </div>
      </section> */}

      {/* ============================ HIGHLIGHTS (blue band) ============ */}
      {/* <section className="mt-16 bg-[radial-gradient(circle_at_100%_0%,rgba(249,115,22,0.35),transparent_45%),linear-gradient(135deg,#1e3a8a,#2563eb)] py-16">
        <div className="mx-auto grid w-[min(1240px,calc(100%-40px))] gap-5 md:grid-cols-3">
          {highlights.map(({ title, text, icon: Icon }, index) => (
            <motion.div
              key={title}
              {...fadeUp(index * 0.1)}
              className="flex flex-col items-center rounded-2xl border border-white/20 bg-white px-6 py-8 text-center shadow-[0_24px_50px_-30px_rgba(0,0,0,0.6)] transition duration-500 hover:-translate-y-1.5"
            >
              <span className="mb-4 grid h-11 w-11 place-items-center rounded-full bg-orange-500 text-white">
                <Icon size={20} />
              </span>
              <p className={`${serif} text-4xl font-semibold text-[#0a0a0f]`}>{title}</p>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </motion.div>
          ))}
        </div>
      </section> */}

      {/* ============================== CLOSING (black) ================= */}
      {/* <section className="grid justify-items-center gap-3.5 bg-[radial-gradient(circle_at_50%_0%,rgba(249,115,22,0.35),transparent_55%),linear-gradient(180deg,#0a0a0f,#000)] px-6 py-24 text-center text-white">
        <div className="text-2xl text-orange-500">✦</div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-400">
          Your day, well spent
        </p>
        <h2 className={`${serif} text-4xl font-light leading-tight md:text-6xl`}>
          Start at 4:30 am,
          <br />
          <span className="italic text-orange-500">grow by 8:30 pm.</span>
        </h2>

        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <motion.a
            href={JAPA_URL}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className={orangeButton}
          >
            <Sunrise size={18} />
            Join Morning Japa
          </motion.a>
          <motion.a
            href={ZOOM_URL}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="inline-flex items-center gap-2.5 rounded-full bg-blue-600 px-7 py-3.5 text-sm font-semibold tracking-wide text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
          >
            <Video size={18} />
            Join on Zoom
          </motion.a>
        </div>

        <span className="mt-6 text-3xl text-white/80" style={{ fontFamily: "Caveat, cursive" }}>
          Hare Krishna
        </span>
      </section> */}