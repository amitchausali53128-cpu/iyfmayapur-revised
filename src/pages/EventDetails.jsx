import { useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiCalendar, FiCheck, FiClock, FiMapPin, FiUsers, FiAward } from 'react-icons/fi'
import { useCmsContent } from '../lib/cmsStore.js'
import PuriCampGallery from '../assets/components/PuriCampGallery.jsx'

function getResponseUrl(url) {
  return url?.replace(/\/viewform(?:\?.*)?$/, '/formResponse')
}

export default function EventDetails() {
  const { eventSlug } = useParams()
  const cms = useCmsContent()
  const event = cms.events.find((item) => item.slug === eventSlug)
  const formRef = useRef(null)
  const [status, setStatus] = useState('idle')
  const [configurationError, setConfigurationError] = useState(false)

  if (!event) return <Navigate to="/events" replace />

  const isCompleted = event.status === 'completed' || event.slug === 'alumni-camp-jagannath-puri-2026'
  const activeGoogleForm = event.registrationForm
  const isGoogleFormConfigured = Boolean(
    activeGoogleForm?.url &&
    activeGoogleForm.fields?.length &&
    activeGoogleForm.fields.every((field) => field.entry),
  )

  const handleSubmit = (submitEvent) => {
    if (!isGoogleFormConfigured) {
      submitEvent.preventDefault()
      setConfigurationError(true)
      return
    }
    setConfigurationError(false)
    setStatus('submitting')
  }

  const handleGoogleResponse = () => {
    if (status !== 'submitting') return
    setStatus('success')
    formRef.current?.reset()
  }

  return (
    <div className="min-h-screen bg-[#fffaf2] text-[#252116]">
      <iframe name="google-form-response" title="Google Form response" className="hidden" onLoad={handleGoogleResponse} />

      {/* Hero Header */}
      <section className="relative min-h-[480px] overflow-hidden">
        <img src={event.image} alt={event.title} className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" decoding="async" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#13251c]/95 via-[#13251c]/75 to-[#13251c]/20" />
        <div className="relative mx-auto flex min-h-[480px] max-w-6xl flex-col justify-end px-5 py-14 text-white">
          <Link to="/events" className="absolute top-8 inline-flex items-center gap-2 rounded-full bg-black/25 px-4 py-2 text-sm font-semibold backdrop-blur transition hover:bg-black/40">
            <FiArrowLeft /> Back to events
          </Link>
          <div className="mb-4 flex items-center gap-2.5 flex-wrap">
            <span className="w-fit rounded-full bg-[#e5a74f] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#31200b]">
              {event.category}
            </span>
            {isCompleted && (
              <span className="w-fit rounded-full bg-emerald-500/90 text-white px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider backdrop-blur">
                ✓ Event Concluded
              </span>
            )}
          </div>
          <h1 className="max-w-3xl text-4xl font-black sm:text-6xl font-serif">{event.title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-white/80">{event.summary}</p>
        </div>
      </section>

      {/* Concluded Camp Status Banner */}
      {isCompleted && (
        <div className="mx-auto -mt-8 max-w-6xl px-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-amber-300/80 bg-gradient-to-r from-amber-50 via-white to-amber-50/50 p-5 shadow-[0_20px_50px_rgba(75,55,24,0.08)] sm:p-7">
            <div className="flex items-center gap-3.5">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-800 text-2xl shrink-0">
                <FiAward />
              </span>
              <div>
                <p className="text-xs font-black uppercase tracking-[0.18em] text-[#b66d24]">Event Status</p>
                <h2 className="mt-1 text-xl sm:text-2xl font-bold text-[#1f2a25] font-serif">
                  Camp Successfully Concluded
                </h2>
                <p className="text-xs sm:text-sm text-stone-600">
                  Thank you to all alumni devotees who participated in this blissful retreat!
                </p>
              </div>
            </div>
            <a
              href="#highlights"
              className="inline-flex items-center gap-2 rounded-xl bg-[#276244] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#1d5037] transition"
            >
              Browse Photo Highlights ↓
            </a>
          </div>
        </div>
      )}

      {/* Main Details Grid */}
      <main className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[1fr_400px] lg:py-20">
        <article className="space-y-10">
          <div className="grid gap-3 sm:grid-cols-3">
            <Info icon={<FiCalendar />} label="Date" value={event.date} />
            <Info icon={<FiMapPin />} label="Location" value={event.location} />
            <Info icon={<FiClock />} label="Duration" value={event.duration} />
          </div>

          <div>
            <h2 className="text-2xl font-black font-serif text-stone-900">About this event</h2>
            <p className="mt-4 leading-8 text-stone-600 text-base sm:text-lg">{event.description}</p>
          </div>

          {!!event.highlights?.length && (
            <div>
              <h2 className="text-2xl font-black font-serif text-stone-900">Program Highlights</h2>
              <ul className="mt-5 space-y-3">
                {event.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm">
                    <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#dfeeda] text-[#276244] text-xs">
                      <FiCheck />
                    </span>
                    <span className="text-stone-700 font-medium text-sm sm:text-base">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>

        {/* Right Aside */}
        <aside id="registration" className="h-fit rounded-[1.75rem] border border-[#e9dfcd] bg-white p-6 shadow-[0_20px_50px_rgba(75,55,24,0.12)] sm:p-8 lg:sticky lg:top-24">
          {isCompleted ? (
            <div className="py-8 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#dfeeda] text-3xl text-[#276244]">
                <FiCheck />
              </span>
              <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-[#b66d24]">Archived Event</p>
              <h2 className="mt-2 text-2xl font-black font-serif text-stone-900">Registrations Closed</h2>
              <p className="mt-3 leading-6 text-stone-600 text-sm">
                This camp has concluded. Browse the photo memories below to see glimpses of the retreat.
              </p>
              <a
                href="#highlights"
                className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 border border-amber-300/80 py-3 text-sm font-bold transition"
              >
                View Highlights Below
              </a>
            </div>
          ) : !activeGoogleForm && event.registrationUrl ? (
            <div className="py-6 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#dfeeda] text-2xl text-[#276244]">
                <FiCalendar />
              </span>
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-[#b66d24]">Registration Open</p>
              <h2 className="mt-2 text-2xl font-black font-serif">{event.title}</h2>
              {event.contribution && (
                <p className="mt-2 text-sm font-semibold text-stone-700">Donation: {event.contribution}</p>
              )}
              <a
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 flex w-full items-center justify-center rounded-xl bg-[#276244] px-5 py-3.5 font-extrabold text-white shadow-lg shadow-[#276244]/15 transition hover:bg-[#1d5037]"
              >
                Register Now
              </a>
            </div>
          ) : !activeGoogleForm ? (
            <div className="py-10 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#f5ead7] text-2xl text-[#a85e19]">
                <FiCalendar />
              </span>
              <p className="mt-5 text-sm font-bold uppercase tracking-[0.2em] text-[#b66d24]">Coming soon</p>
              <h2 className="mt-2 text-2xl font-black font-serif">Registration opening soon</h2>
              <p className="mt-3 leading-7 text-stone-600 text-sm">
                The registration form for {event.title} will be available here once dates are officially confirmed.
              </p>
            </div>
          ) : status === 'success' ? (
            <div className="py-12 text-center" role="status">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#dfeeda] text-3xl text-[#276244]"><FiCheck /></span>
              <h2 className="mt-5 text-2xl font-black">Response received!</h2>
              <p className="mt-3 leading-7 text-stone-600">Thank you. Your response for {event.title} has been submitted.</p>
              <button type="button" onClick={() => setStatus('idle')} className="mt-6 font-bold text-[#a85e19] hover:underline">Submit another response</button>
            </div>
          ) : (
            <>
              {event.registrationUrl && (
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mb-6 flex w-full items-center justify-center rounded-xl bg-[#276244] px-5 py-3.5 text-center font-extrabold text-white shadow-lg shadow-[#276244]/15 transition hover:bg-[#1d5037] focus:outline-none focus:ring-4 focus:ring-[#276244]/20"
                >
                  Register for the event
                </a>
              )}
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#b66d24]">{activeGoogleForm.eyebrow || 'Reserve your place'}</p>
              <h2 className="mt-2 text-2xl font-black">{activeGoogleForm.title || 'Register your interest'}</h2>
              <p className="mt-2 text-sm leading-6 text-stone-500">{activeGoogleForm.description || 'Fill in your details to register for this event.'}</p>

              <form
                ref={formRef}
                className="mt-6 space-y-4"
                action={getResponseUrl(activeGoogleForm.url)}
                method="POST"
                target="google-form-response"
                onSubmit={handleSubmit}
              >
                {activeGoogleForm.fields.map((field) => <FormField key={field.entry} field={field} />)}

                {configurationError && (
                  <p className="rounded-xl bg-red-50 p-3 text-sm leading-5 text-red-700" role="alert">This event’s Google Form configuration is incomplete. Check its URL and field IDs in <code>events.js</code>.</p>
                )}

                <button disabled={status === 'submitting'} className="w-full rounded-xl bg-[#276244] px-5 py-3.5 font-extrabold text-white shadow-lg shadow-[#276244]/15 transition hover:bg-[#1d5037] disabled:cursor-wait disabled:opacity-70">
                  {status === 'submitting' ? 'Sending response…' : activeGoogleForm.submitLabel || 'Register for this event'}
                </button>
                <p className="text-center text-xs leading-5 text-stone-400">Your response is securely submitted to our Google Form.</p>
              </form>
            </>
          )}
        </aside>
      </main>

      {/* Photo Highlights Section for Puri Camp */}
      {isCompleted && (
        <section id="highlights" className="mx-auto max-w-6xl px-5 pb-20 pt-4">
          <div className="rounded-3xl border border-amber-200/80 bg-white p-6 sm:p-10 shadow-sm">
            <PuriCampGallery showHeader={true} />
          </div>
        </section>
      )}
    </div>
  )
}

function Info({ icon, label, value }) {
  return (
    <div className="rounded-2xl border border-[#e9dfcd] bg-white p-5 shadow-sm">
      <span className="text-xl text-[#b66d24]">{icon}</span>
      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-stone-400">{label}</p>
      <p className="mt-1 font-bold text-stone-700">{value}</p>
    </div>
  )
}

function FormField({ field }) {
  const { label, entry, required, type = 'text', ...inputProps } = field

  return (
    <label className="block text-sm font-bold text-stone-700">
      {label}{!required && <span className="font-normal text-stone-400"> (optional)</span>}
      {type === 'textarea' ? (
        <textarea name={entry} required={required} {...inputProps} className="mt-2 w-full resize-none rounded-xl border border-stone-200 bg-[#fffcf7] px-4 py-3 font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b87934] focus:ring-4 focus:ring-[#d99a43]/10" />
      ) : (
        <input name={entry} required={required} type={type} {...inputProps} className="mt-2 w-full rounded-xl border border-stone-200 bg-[#fffcf7] px-4 py-3 font-normal outline-none transition placeholder:text-stone-400 focus:border-[#b87934] focus:ring-4 focus:ring-[#d99a43]/10" />
      )}
    </label>
  )
}
