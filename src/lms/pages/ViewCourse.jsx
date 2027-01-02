import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  getCourseById,
  getCurrentUser,
  getStudentById,
  enrollInCourse,
} from "../utils/lmsState";
import {
  FaGraduationCap,
  FaClock,
  FaBookOpen,
  FaAward,
  FaChevronDown,
  FaChevronUp,
  FaCheckCircle,
} from "react-icons/fa";

export default function ViewCourse() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [course, setCourse] = useState(null);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [expandedModule, setExpandedModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!courseId) {
      setLoading(false);
      setCourse(null);
      setIsEnrolled(false);
      return;
    }

    let isActive = true;

    async function loadData() {
      setLoading(true);
      setCourse(null);
      setIsEnrolled(false);
      setErrorMessage("");

      try {
        const foundCourse = await getCourseById(courseId);
        if (!isActive) return;
        setCourse(foundCourse || null);
      } catch (err) {
        console.error("Error loading course details:", err);
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      isActive = false;
    };
  }, [courseId]);

  useEffect(() => {
    let isActive = true;

    async function loadEnrollmentState() {
      if (!courseId || !course) return;

      const currentUser = getCurrentUser();
      if (!currentUser) {
        if (isActive) setIsEnrolled(false);
        return;
      }

      try {
        const student = await getStudentById(currentUser.id);
        if (!isActive) return;

        const enrolled = student?.enrollments?.some(
          (enrollment) => String(enrollment.courseId) === String(courseId)
        );
        setIsEnrolled(Boolean(enrolled));
      } catch (err) {
        console.error("Error loading enrollment state:", err);
        if (isActive) setIsEnrolled(false);
      }
    }

    loadEnrollmentState();
    return () => {
      isActive = false;
    };
  }, [courseId, course]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#e7eee9] border-t-[#1f5d42]" />
          <p className="text-sm font-medium text-[#587064]">Loading course details...</p>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-6 text-center">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#1f5d42]">Course Not Found</h2>
          <p className="mt-2 text-sm text-[#587064]">
            The course you are looking for does not exist or has been removed.
          </p>
          <button
            type="button"
            onClick={() => navigate("/lms")}
            className="mt-5 rounded-xl bg-[#1f5d42] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#174a34] cursor-pointer"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  let totalLessons = 0;
  course.modules?.forEach((mod) => {
    totalLessons += mod.lessons?.length || 0;
  });

  const handleEnrollment = async () => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }

    try {
      setEnrolling(true);
      setErrorMessage("");
      await enrollInCourse(course._id);
      navigate(`/lms/player/${course._id}`);
    } catch (err) {
      console.error("Error enrolling in course:", err);
      setErrorMessage(err.message || "Unable to start course right now.");
      setEnrolling(false);
    }
  };

  const toggleModule = (modId) => {
    setExpandedModule((prev) => (prev === modId ? null : modId));
  };

  return (
    <div className="min-h-full bg-[#faf8f3] pb-16">
      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-[#143d2d] to-[#1f5d42] px-4 py-12 text-white md:px-8 lg:py-16">
        <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#f59e0b]/10 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-80 w-80 rounded-full bg-[#f59e0b]/10 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#f59e0b]/30 bg-[#f59e0b]/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#fbbf24]">
              {course.category} Course
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-300/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
              <FaCheckCircle /> Free Access
            </span>
          </div>

          <h1 className="mt-4 max-w-3xl font-serif text-3xl font-bold leading-tight text-white md:text-5xl">
            {course.title}
          </h1>

          <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80 md:text-lg">
            {course.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-6 text-sm text-white/80">
            <span className="flex items-center gap-2">
              <FaGraduationCap className="text-lg text-[#f59e0b]" />
              <span>{course.level} Level</span>
            </span>
            <span className="flex items-center gap-2">
              <FaClock className="text-lg text-[#f59e0b]" />
              <span>{course.duration} Duration</span>
            </span>
            <span className="flex items-center gap-2">
              <FaBookOpen className="text-lg text-[#f59e0b]" />
              <span>{totalLessons} Lessons</span>
            </span>
          </div>
        </div>
      </div>

      {/* Content + Sticky Enrollment Card */}
      <div className="mx-auto mt-10 grid max-w-6xl gap-8 px-4 md:px-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <div className="rounded-2xl border border-[#e7eee9] bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-4 border-b border-[#e7eee9] pb-2 font-serif text-2xl font-bold text-[#1f5d42]">
              About this Course
            </h2>
            <p className="whitespace-pre-line text-justify leading-relaxed text-[#587064]">
              {course.longDescription || course.description}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e7eee9] bg-white p-6 shadow-sm md:p-8">
            <h2 className="mb-6 border-b border-[#e7eee9] pb-2 font-serif text-2xl font-bold text-[#1f5d42]">
              Course Syllabus
            </h2>

            {course.modules && course.modules.length > 0 ? (
              <div className="space-y-4">
                {course.modules.map((mod, idx) => {
                  const isExpanded =
                    expandedModule === mod._id || (expandedModule === null && idx === 0);

                  return (
                    <div
                      key={mod._id}
                      className="overflow-hidden rounded-xl border border-[#e7eee9] shadow-xs"
                    >
                      <button
                        type="button"
                        onClick={() => toggleModule(mod._id)}
                        className="flex w-full items-center justify-between bg-[#f3f7f4] p-4 text-left transition hover:bg-[#eaf2ed] cursor-pointer"
                      >
                        <div>
                          <h3 className="text-base font-semibold text-[#234d3a] md:text-lg">
                            {mod.title}
                          </h3>
                          <span className="mt-1 block text-xs text-[#718278]">
                            {mod.lessons?.length || 0} Lessons
                          </span>
                        </div>
                        {isExpanded ? (
                          <FaChevronUp className="text-[#587064]" />
                        ) : (
                          <FaChevronDown className="text-[#587064]" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="divide-y divide-[#e7eee9] bg-white">
                          {mod.lessons?.map((lesson) => (
                            <div
                              key={lesson._id}
                              className="flex items-center justify-between p-4 transition hover:bg-[#f8faf8]"
                            >
                              <div className="flex items-center gap-3">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#f59e0b]" />
                                <span className="text-sm font-medium text-[#3f5f50]">
                                  {lesson.title}
                                </span>
                              </div>
                              <span className="rounded-full bg-[#f3f7f4] px-2 py-0.5 text-xs text-[#718278]">
                                {lesson.duration}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[#718278]">No modules listed for this course yet.</p>
            )}
          </div>
        </div>

        {/* Enrollment Card */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 overflow-hidden rounded-2xl border border-[#e7eee9] bg-white shadow-lg">
            <div className="relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-[#143d2d]">
              <img
                src={course.imgUrl}
                alt={course.title}
                className="h-full w-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#143d2d]/70 to-transparent" />
            </div>

            <div className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#718278]">
                  Course Fee
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-sm font-extrabold text-emerald-700">
                  <FaCheckCircle /> Free
                </span>
              </div>

              {errorMessage && (
                <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {errorMessage}
                </div>
              )}

              {isEnrolled ? (
                <button
                  type="button"
                  onClick={() => navigate(`/lms/player/${course._id}`)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f5d42] px-4 py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#174a34] cursor-pointer"
                >
                  <FaGraduationCap className="text-xl" />
                  <span>Resume Learning</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleEnrollment}
                  disabled={enrolling}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f59e0b] px-4 py-3 font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  {enrolling ? "Starting..." : "Enroll for Free"}
                </button>
              )}

              <p className="mt-3 text-center text-[11px] text-[#718278]">
                {getCurrentUser()
                  ? "Signed in with your Sadhna account."
                  : "Sign in once with your Sadhna account to save progress."}
              </p>

              <div className="mt-7 space-y-4 border-t border-[#e7eee9] pt-6">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#234d3a]">
                  This Free Course Includes:
                </h4>

                <div className="flex items-start gap-3 text-sm text-[#587064]">
                  <FaClock className="mt-0.5 shrink-0 text-[#f59e0b]" />
                  <span>{course.duration} of guided video lessons</span>
                </div>

                <div className="flex items-start gap-3 text-sm text-[#587064]">
                  <FaBookOpen className="mt-0.5 shrink-0 text-[#f59e0b]" />
                  <span>{totalLessons} lessons with downloadable resources</span>
                </div>

                <div className="flex items-start gap-3 text-sm text-[#587064]">
                  <FaAward className="mt-0.5 shrink-0 text-[#f59e0b]" />
                  <span>Official completion certificate from IYF Sridham Mayapur</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
