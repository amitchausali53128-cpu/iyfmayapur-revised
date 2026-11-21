import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { FiX, FiChevronLeft, FiChevronRight, FiMaximize2 } from 'react-icons/fi'
import { puriCampPhotos } from '../../data/puriCampHighlights'

export default function PuriCampGallery({ showHeader = true, compact = false }) {
  const [selectedIndex, setSelectedIndex] = useState(null)

  const openLightbox = (index) => setSelectedIndex(index)
  const closeLightbox = () => setSelectedIndex(null)

  const showNext = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev + 1) % puriCampPhotos.length))
  }, [])

  const showPrev = useCallback(() => {
    setSelectedIndex((prev) => (prev === null ? null : (prev - 1 + puriCampPhotos.length) % puriCampPhotos.length))
  }, [])

  useEffect(() => {
    if (selectedIndex === null) return

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowRight') showNext()
      if (e.key === 'ArrowLeft') showPrev()
    }

    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [selectedIndex, showNext, showPrev])

  const displayedPhotos = compact ? puriCampPhotos.slice(0, 8) : puriCampPhotos

  return (
    <div className="w-full">
      {showHeader && (
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-800 text-[11px] font-semibold uppercase tracking-[0.25em] mb-3">
              <span>✦</span> Concluded Event Highlights <span>✦</span>
            </div>
            <h2 className="text-3xl font-black text-stone-900 sm:text-4xl font-serif">
              Jagannath Puri Alumni Camp{' '}
              <span className="italic font-normal text-amber-600">Memories</span>
            </h2>
            <p className="mt-2 text-stone-600 text-sm sm:text-base max-w-2xl">
              Glimpses of bliss, soul-stirring kirtan, parikrama, ocean prasadam, and heartfelt devotee association from our alumni retreat at Sri Jagannath Puri Dham.
            </p>
          </div>
          <div className="text-xs text-stone-500 font-medium">
            <span className="text-amber-700 font-bold">{puriCampPhotos.length}</span> Memorable Moments
          </div>
        </div>
      )}

      {/* Grid of Photos */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
        {displayedPhotos.map((photo, index) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.04 }}
            className={`group relative overflow-hidden rounded-2xl bg-stone-900/10 cursor-pointer border border-amber-200/60 shadow-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${
              index === 0 ? 'col-span-2 row-span-2 aspect-[4/3] sm:aspect-auto sm:h-full' : 'aspect-square'
            }`}
            onClick={() => openLightbox(index)}
          >
            <img
              src={photo.src}
              alt={photo.alt}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-108"
              loading="lazy"
            />
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Hover Caption & Expand Icon */}
            <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between pointer-events-none">
              <span className="text-xs sm:text-sm font-semibold truncate drop-shadow">
                {photo.caption}
              </span>
              <span className="p-1.5 rounded-full bg-black/40 backdrop-blur-md text-amber-300 shrink-0 ml-2">
                <FiMaximize2 size={13} />
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 backdrop-blur-md p-4 sm:p-8"
            onClick={closeLightbox}
          >
            {/* Close Button */}
            <button
              onClick={closeLightbox}
              className="absolute top-5 right-5 z-50 p-2.5 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
              aria-label="Close photo viewer"
            >
              <FiX size={22} />
            </button>

            {/* Photo Counter */}
            <div className="absolute top-5 left-5 z-50 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold text-white/90">
              {selectedIndex + 1} / {puriCampPhotos.length}
            </div>

            {/* Previous Button */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                showPrev()
              }}
              className="absolute left-3 sm:left-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
              aria-label="Previous photo"
            >
              <FiChevronLeft size={26} />
            </button>

            {/* Next Button */}
            <button
              onClick={(e) => {
                e.stopPropagation()
                showNext()
              }}
              className="absolute right-3 sm:right-6 z-50 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-colors"
              aria-label="Next photo"
            >
              <FiChevronRight size={26} />
            </button>

            {/* Lightbox Content */}
            <motion.div
              key={selectedIndex}
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="max-h-[85vh] max-w-[90vw] sm:max-w-4xl flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={puriCampPhotos[selectedIndex].src}
                alt={puriCampPhotos[selectedIndex].alt}
                className="max-h-[75vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl border border-white/10"
              />
              <p className="mt-4 text-center text-sm sm:text-base font-serif text-white/90 italic">
                {puriCampPhotos[selectedIndex].caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
