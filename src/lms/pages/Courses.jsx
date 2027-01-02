import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Search, Sparkles } from "lucide-react";
import { CourseCard } from "../components/Card";
import { getCourses } from "../utils/lmsState";

const CATEGORIES = ["All", "Youth", "Vedic"];

export default function Courses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchCourses() {
      try {
        setLoading(true);
        setLoadError("");
        const data = await getCourses();
        if (active) {
          setCourses(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error loading courses:", err);
        if (active) {
          setLoadError("Unable to load courses right now. Please try again shortly.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchCourses();
    return () => {
      active = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesCategory =
        activeCategory === "All" || course.category === activeCategory;
      const matchesQuery =
        !query ||
        course.title?.toLowerCase().includes(query) ||
        course.description?.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [courses, activeCategory, searchQuery]);

  const youthCount = courses.filter((c) => c.category === "Youth").length;
  const vedicCount = courses.filter((c) => c.category === "Vedic").length;

  return (
    <div className="min-h-full bg-[#faf8f3] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Header Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#143d2d] via-[#1f5d42] to-[#1a4d38] p-6 text-white shadow-lg sm:p-10">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#f59e0b]/20 blur-3xl" />
          <div className="relative max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#f59e0b]/40 bg-[#f59e0b]/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#fbbf24]">
              <Sparkles size={13} />
              All Courses Free • Single Sadhna Login
            </span>
            <h1 className="mt-4 font-serif text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
              Learn timeless wisdom at your own pace.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
              Explore practical Youth programs and structured Vedic scripture courses — completely free for every seeker with your existing IYF Mayapur account.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#course-catalog"
                className="inline-flex items-center gap-2 rounded-full bg-[#f59e0b] px-5 py-2.5 text-sm font-bold text-[#143d2d] shadow-md transition hover:bg-[#fbbf24]"
              >
                Browse Courses <ArrowRight size={16} />
              </a>
              <Link
                to="/lms/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                My Learning Dashboard
              </Link>
            </div>
          </div>
        </section>

        {/* Category Showcase Cards */}
        <section className="grid gap-5 md:grid-cols-2">
          <button
            type="button"
            onClick={() => navigate("/lms/youth")}
            className="group relative flex min-h-[200px] items-end overflow-hidden rounded-2xl p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
          >
            <div className="absolute inset-0 bg-[url('https://res.cloudinary.com/vjclcebe/image/upload/q_auto,f_auto/mayapur/mayapur/road')] bg-cover bg-center transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
            <div className="relative z-10 flex w-full items-end justify-between gap-4 text-white">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f59e0b]/90 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#143d2d]">
                  <Sparkles size={11} /> Free
                </span>
                <h2 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Youth Courses</h2>
                <p className="mt-1 text-xs text-white/80 sm:text-sm">
                  Lifestyle, mindset, habits &amp; purpose{youthCount > 0 ? ` • ${youthCount} courses` : ""}
                </p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-sm transition group-hover:bg-[#f59e0b] group-hover:text-[#143d2d]">
                <ArrowRight size={18} />
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/lms/vedic")}
            className="group relative flex min-h-[200px] items-end overflow-hidden rounded-2xl p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer"
          >
            <div className="absolute inset-0 bg-[url('https://res.cloudinary.com/vjclcebe/image/upload/q_auto,f_auto/mayapur/mayapur/dev')] bg-cover bg-center transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/15" />
            <div className="relative z-10 flex w-full items-end justify-between gap-4 text-white">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#f59e0b]/90 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#143d2d]">
                  <BookOpen size={11} /> Free
                </span>
                <h2 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">Vedic Courses</h2>
                <p className="mt-1 text-xs text-white/80 sm:text-sm">
                  Systematic study of sacred Vedic scriptures{vedicCount > 0 ? ` • ${vedicCount} courses` : ""}
                </p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-sm transition group-hover:bg-[#f59e0b] group-hover:text-[#143d2d]">
                <ArrowRight size={18} />
              </span>
            </div>
          </button>
        </section>

        {/* Full Free Course Catalog */}
        <section id="course-catalog" className="scroll-mt-24 space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b66d24]">
                Open Catalog
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#1f5d42] sm:text-3xl">
                All Free Courses
              </h2>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Filter Tabs */}
              <div className="inline-flex rounded-xl border border-[#dce7df] bg-white p-1 shadow-xs">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                      activeCategory === category
                        ? "bg-[#1f5d42] text-white shadow-xs"
                        : "text-[#587064] hover:text-[#1f5d42]"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {/* Search */}
              <label className="relative block">
                <span className="sr-only">Search courses</span>
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#718278]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses..."
                  className="w-full rounded-xl border border-[#dce7df] bg-white py-2 pl-9 pr-3 text-sm text-[#1f2a25] outline-none transition placeholder:text-[#8a9991] focus:border-[#1f5d42] focus:ring-2 focus:ring-[#1f5d42]/15 sm:w-56"
                />
              </label>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-72 animate-pulse rounded-2xl border border-[#e7eee9] bg-white/80"
                />
              ))}
            </div>
          ) : loadError ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-8 text-center">
              <p className="text-sm font-medium text-amber-900">{loadError}</p>
            </div>
          ) : filteredCourses.length === 0 ? (
            <div className="rounded-2xl border border-[#e7eee9] bg-white p-10 text-center shadow-sm">
              <p className="text-2xl text-[#f59e0b]">✦</p>
              <p className="mt-2 font-medium text-[#1f5d42]">
                {courses.length === 0
                  ? "No courses are published yet."
                  : "No courses match your current filter."}
              </p>
              {(activeCategory !== "All" || searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("All");
                    setSearchQuery("");
                  }}
                  className="mt-4 rounded-full border border-[#1f5d42]/20 px-4 py-1.5 text-xs font-semibold text-[#1f5d42] hover:bg-[#edf5f0] cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filteredCourses.map((course) => (
                <CourseCard
                  key={course._id}
                  courseId={course._id}
                  imageUrl={course.imgUrl}
                  title={course.title}
                  category={course.category}
                  level={course.level}
                  duration={course.duration}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
