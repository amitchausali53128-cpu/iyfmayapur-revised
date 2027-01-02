import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FiCalendar, FiMapPin, FiImage, FiCheck, FiArrowRight, FiClock } from 'react-icons/fi'
import { motion, AnimatePresence } from 'motion/react'
import { useCmsContent } from '../lib/cmsStore.js'
import PuriCampGallery from '../assets/components/PuriCampGallery.jsx'

export default function Events() {
  const cms = useCmsContent()
  const events = cms.events
  // Default selected event is Puri Camp so its photos are displayed when selected
  const [selectedSlug, setSelectedSlug] = useState('alumni-camp-jagannath-puri-2026')
  const detailsRef = useRef(null)

  const selectedEvent = events.find((e) => e.slug === selectedSlug) || events[0]

  const handleSelectEvent = (slug) => {
    setSelectedSlug(slug)
    if (detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="min-h-screen bg-[#fffaf2] text-[#252116]">
      {/* ====================================================
          PAGE HEADER
          ==================================================== */}
      <section className="relative isolate overflow-hidden bg-[#1f3b2d] px-5 py-20 text-white sm:py-28">
        <div className="absolute -left-20 top-4 -z-10 h-72 w-72 rounded-full bg-[#e9a23b]/25 blur-3xl" />
        <div className="absolute -right-20 bottom-0 -z-10 h-80 w-80 rounded-full bg-[#9fc66b]/20 blur-3xl" />
        <div className="mx-auto max-w-6xl">
          <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold tracking-wide text-[#f9d995] backdrop-blur">
            Gather • Grow • Celebrate
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight sm:text-6xl lg:text-7xl font-serif">
            Camps & Gatherings
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg">
            Cherished spiritual retreats, youth festivals, and devotee associations organized by IYF Mayapur. Select any camp below to explore its memories.
          </p>
        </div>
      </section>

      {/* ====================================================
          MAIN CONTENT AREA
          ==================================================== */}
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-20 space-y-16">
        {/* ==================================================
            1. ALL CAMPS IN CARDS
            ================================================== */}
        <section>
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#b66d24]">Our Archives</p>
              <h2 className="mt-2 text-3xl font-black sm:text-4xl font-serif">Select a Camp</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-stone-600">
              Click on <strong className="text-amber-800">Puri Camp</strong> to view its photo highlights gallery below.
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {events.map((event) => {
              const isSelected = selectedSlug === event.slug
              const isPuriCamp = event.slug === 'alumni-camp-jagannath-puri-2026'

              return (
                <motion.div
                  key={event.slug}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => handleSelectEvent(event.slug)}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white border cursor-pointer transition-all duration-300 ${
                    isSelected
                      ? 'border-amber-500 ring-2 ring-amber-500/70 shadow-xl bg-amber-50/15'
                      : 'border-[#e9dfcd] shadow-sm hover:shadow-md hover:border-amber-300'
                  }`}
                >
                  {/* Image Container */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-900/10">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                    {/* Category Pill */}
                    <span className="absolute left-3 top-3 rounded-full bg-[#fffaf2]/95 px-2.5 py-1 text-[11px] font-bold text-[#805019] shadow-sm">
                      {event.category}
                    </span>

                    {/* Photo Badge for Puri Camp */}
                    {isPuriCamp && (
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-emerald-600 text-white px-2.5 py-1 text-[11px] font-bold shadow-md">
                        <FiImage size={12} /> 11 Photos
                      </span>
                    )}

                    {/* Selected Badge */}
                    {isSelected && (
                      <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white text-xs font-semibold drop-shadow">
                        <span className="inline-flex items-center gap-1 text-amber-300">
                          <FiCheck size={14} /> Selected
                        </span>
                        <span className="text-[11px] opacity-80">Viewing below ↓</span>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-col flex-1 p-5 justify-between">
                    <div>
                      <h3 className={`text-lg font-bold font-serif leading-snug transition-colors ${
                        isSelected ? 'text-amber-900 font-extrabold' : 'text-stone-900 group-hover:text-amber-800'
                      }`}>
                        {event.title}
                      </h3>
                      <p className="mt-2 text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {event.summary}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                      <span className="flex items-center gap-1 truncate">
                        <FiMapPin className="text-[#b66d24] shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </span>
                      <span className={`font-semibold shrink-0 ml-2 ${
                        isPuriCamp ? 'text-amber-700 underline font-bold' : 'text-stone-400'
                      }`}>
                        {isPuriCamp ? 'View Photos' : 'Details'}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </section>

        {/* ==================================================
            2. SELECTED CAMP VIEW & HIGHLIGHTS
            ================================================== */}
        <section ref={detailsRef} id="selected-camp-view" className="scroll-mt-24">
          <AnimatePresence mode="wait">
            {selectedSlug === 'alumni-camp-jagannath-puri-2026' ? (
              /* PURI CAMP SELECTED: PHOTO HIGHLIGHTS GALLERY */
              <motion.div
                key="puri-camp-highlights"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="rounded-3xl border border-amber-300/80 bg-gradient-to-b from-white via-[#fffdfa] to-amber-50/20 p-6 sm:p-10 shadow-md"
              >
                <PuriCampGallery showHeader={true} />

                <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-amber-200/60">
                  <p className="text-sm text-stone-600">
                    Want to read the schedule and details of this alumni retreat?
                  </p>
                  <Link
                    to="/events/alumni-camp-jagannath-puri-2026"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#276244] hover:bg-[#1d5037] text-white px-5 py-2.5 text-sm font-bold shadow-md transition"
                  >
                    <span>View Full Camp Details</span>
                    <FiArrowRight />
                  </Link>
                </div>
              </motion.div>
            ) : (
              /* OTHER CAMPS SELECTED: DETAILS & SUMMARY */
              <motion.div
                key={selectedEvent.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4 }}
                className="rounded-3xl border border-stone-200/90 bg-white p-6 sm:p-10 shadow-sm"
              >
                <div className="grid md:grid-cols-12 gap-8 items-start">
                  <div className="md:col-span-5 aspect-[16/11] rounded-2xl overflow-hidden bg-stone-900/10 shadow-md">
                    <img
                      src={selectedEvent.image}
                      alt={selectedEvent.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="md:col-span-7 flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-800 text-[11px] font-semibold uppercase tracking-[0.2em] mb-3">
                        <span>✦</span> {selectedEvent.category} <span>✦</span>
                      </div>
                      <h3 className="text-2xl sm:text-3xl font-black font-serif text-stone-900">
                        {selectedEvent.title}
                      </h3>
                      <p className="mt-3 text-stone-600 leading-relaxed text-sm sm:text-base">
                        {selectedEvent.description}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-4 text-xs sm:text-sm font-medium text-stone-600">
                        <span className="flex items-center gap-1.5"><FiCalendar className="text-[#b66d24]" /> {selectedEvent.date}</span>
                        <span className="flex items-center gap-1.5"><FiMapPin className="text-[#b66d24]" /> {selectedEvent.location}</span>
                        <span className="flex items-center gap-1.5"><FiClock className="text-[#b66d24]" /> {selectedEvent.duration}</span>
                      </div>

                      {/* Highlights */}
                      {!!selectedEvent.highlights?.length && (
                        <div className="mt-6 pt-5 border-t border-stone-100">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-3">
                            Key Program Features:
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedEvent.highlights.map((h) => (
                              <span key={h} className="text-xs bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-lg text-stone-700">
                                ✦ {h}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="mt-8 pt-5 border-t border-stone-100 flex flex-wrap items-center justify-between gap-4">
                      <p className="text-xs text-stone-500">
                        Photos for this event will be archived soon.
                      </p>
                      <button
                        onClick={() => handleSelectEvent('alumni-camp-jagannath-puri-2026')}
                        className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-amber-800 hover:text-amber-900 bg-amber-100/70 hover:bg-amber-100 px-4 py-2 rounded-xl border border-amber-300 transition cursor-pointer"
                      >
                        <FiImage size={14} />
                        <span>View Puri Camp Photos</span>
                        <FiArrowRight size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>
    </div>
  )
}
