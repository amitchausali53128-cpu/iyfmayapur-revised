import { jwtDecode } from "jwt-decode";
import { clearAuthSession, getValidToken } from "../../pages/sadhna/utils/authSession";

// State Manager for IYF LMS using live Backend APIs with unified Sadhna Auth
const SADHNA_API_URL = import.meta.env.VITE_SADHNA_API_URL;
const API_BASE_URL =
  import.meta.env.VITE_LMS_API_URL ||
  (SADHNA_API_URL ? `${SADHNA_API_URL.replace(/\/+$/, "")}/api` : "http://localhost:3000/api");

const LOCAL_ENROLLMENTS_PREFIX = "iyf_lms_enrollments_";

function getCourseId(courseId) {
  if (!courseId) return null;
  if (typeof courseId === "object") {
    return courseId._id || courseId.id || null;
  }
  return courseId;
}

function getLocalEnrollmentsKey(userId) {
  return `${LOCAL_ENROLLMENTS_PREFIX}${userId}`;
}

function readLocalEnrollments(userId) {
  if (!userId) return [];
  try {
    const raw = localStorage.getItem(getLocalEnrollmentsKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalEnrollments(userId, enrollments) {
  if (!userId) return;
  try {
    localStorage.setItem(getLocalEnrollmentsKey(userId), JSON.stringify(enrollments));
  } catch {
    // Ignore storage quota errors
  }
}

function mergeEnrollments(remote = [], local = []) {
  const byCourse = new Map();
  for (const item of remote) {
    const cid = String(getCourseId(item.courseId) || "");
    if (!cid) continue;
    byCourse.set(cid, { ...item, courseId: cid });
  }
  for (const item of local) {
    const cid = String(getCourseId(item.courseId) || "");
    if (!cid) continue;
    if (!byCourse.has(cid)) {
      byCourse.set(cid, { ...item, courseId: cid });
    }
  }
  return Array.from(byCourse.values());
}

export function getCurrentUser() {
  const token = getValidToken();
  if (!token) return null;

  let decoded = null;
  try {
    decoded = jwtDecode(token);
  } catch {
    return null;
  }

  let storedUser = null;
  try {
    const raw = localStorage.getItem("user");
    storedUser = raw ? JSON.parse(raw) : null;
  } catch {
    storedUser = null;
  }

  const id = storedUser?.id || storedUser?._id || decoded?.id || decoded?._id || decoded?.sub;
  if (!id) return null;

  const preferredName =
    storedUser?.username || storedUser?.name || decoded?.username || decoded?.name || "Devotee";

  return {
    id: String(id),
    _id: String(id),
    name: preferredName,
    username: preferredName,
    email: storedUser?.email || decoded?.email || "",
    role: storedUser?.role || decoded?.role || "student",
    avatar: storedUser?.avatar || null,
  };
}

function buildLocalStudent(user) {
  const enrollments = readLocalEnrollments(user.id);
  return normalizeStudent({
    ...user,
    enrollments,
  });
}

function toEnrollmentArray(studentData = {}) {
  if (studentData.enrolledCourses && typeof studentData.enrolledCourses === "object") {
    return Object.entries(studentData.enrolledCourses).map(([courseId, value]) => {
      if (value && typeof value === "object") {
        return {
          courseId,
          enrollmentDate: value.enrollmentDate || new Date().toISOString(),
          completedLessons: value.completedLessons || [],
          completedQuizzes: value.completedQuizzes || [],
          completed: Boolean(value.completed),
        };
      }

      return {
        courseId,
        enrollmentDate: new Date().toISOString(),
        completedLessons: [],
        completedQuizzes: [],
        completed: Boolean(value),
      };
    });
  }

  if (Array.isArray(studentData.enrollments)) {
    return studentData.enrollments.map((enrollment) => ({
      ...enrollment,
      courseId: getCourseId(enrollment.courseId),
    }));
  }

  return [];
}

function toEnrolledCoursesMap(enrollments = []) {
  return enrollments.reduce((accumulator, enrollment) => {
    const courseId = getCourseId(enrollment.courseId);
    if (!courseId) return accumulator;

    accumulator[courseId] = {
      ...enrollment,
      courseId,
    };

    return accumulator;
  }, {});
}

function normalizeStudent(student) {
  if (!student) return student;

  const enrollments = Array.isArray(student.enrollments) ? student.enrollments : [];

  return {
    ...student,
    id: student._id || student.id,
    enrollments,
    enrolledCourses: toEnrolledCoursesMap(enrollments),
  };
}

function normalizeCourse(course) {
  if (!course) return course;
  return {
    ...course,
    price: "Free",
  };
}

const PAYMENT_API_BASE_URL = import.meta.env.VITE_PAYMENT_API_URL || "";

// Helper wrapper for fetch requests (never wipes the Sadhna session on LMS errors)
async function apiRequest(endpoint, options = {}) {
  try {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = { ...(options.headers || {}) };

    const token = getValidToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: `HTTP error! Status: ${response.status}`,
      }));
      const error = new Error(errorData.message || `HTTP error! Status: ${response.status}`);
      error.status = response.status;
      throw error;
    }

    return await response.json();
  } catch (error) {
    console.error(`API Request Error [${endpoint}]:`, error);
    throw error;
  }
}

async function paymentApiRequest(endpoint, options = {}) {
  try {
    const url = `${PAYMENT_API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : {};

    if (!response.ok) {
      throw new Error(data.error || `Payment API error: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`Payment API Request Error [${endpoint}]:`, error);
    throw error;
  }
}

// ---------------- Unified Logout ----------------
export function logout() {
  clearAuthSession();
}

// ---------------- COURSE OPERATIONS (Admin + Student) ----------------

export async function getCourses() {
  const courses = await apiRequest("/courses");
  return (courses || []).map(normalizeCourse);
}

export async function getCourseById(id) {
  if (!id) {
    console.warn("getCourseById called without a valid id");
    return null;
  }
  const course = await apiRequest(`/courses/${id}`);
  return normalizeCourse(course);
}

export async function saveCourse(courseData) {
  return await apiRequest("/courses", {
    method: "POST",
    body: JSON.stringify({
      ...courseData,
      price: "Free",
    }),
  });
}

export async function deleteCourse(id) {
  return await apiRequest(`/courses/${id}`, {
    method: "DELETE",
  });
}

// ---------------- Cloudinary ----------------
export async function uploadImageToCloudinary(file) {
  const token = getValidToken();
  return await fetch(`${API_BASE_URL}/cloudinary/upload`, {
    method: "POST",
    body: file,
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
}

// ---------------- STUDENT PROFILE & LIST OPERATIONS (Admin) ----------------

export async function getStudents() {
  const students = await apiRequest("/users");
  return (students || []).map(normalizeStudent);
}

export async function getStudentById(id) {
  const currentUser = getCurrentUser();
  const targetId = id || currentUser?.id;
  if (!targetId) return null;

  try {
    const student = await apiRequest(`/users/${targetId}`, { method: "GET" });
    const normalized = normalizeStudent(student);
    const localEnrollments = readLocalEnrollments(targetId);
    const merged = mergeEnrollments(normalized?.enrollments, localEnrollments);
    const isSelf = currentUser && String(currentUser.id) === String(targetId);
    return normalizeStudent({
      ...currentUser,
      ...normalized,
      ...(isSelf && currentUser?.name
        ? { name: currentUser.name, username: currentUser.username || currentUser.name }
        : {}),
      enrollments: merged,
    });
  } catch (err) {
    // Graceful fallback so users logged in via Sadhna Auth keep seamless access
    if (currentUser && String(currentUser.id) === String(targetId)) {
      return buildLocalStudent(currentUser);
    }
    throw err;
  }
}

export async function saveStudent(studentData) {
  const payload = {
    ...studentData,
    enrollments: toEnrollmentArray(studentData),
  };

  delete payload.enrolledCourses;
  if (payload.id && !payload._id) {
    payload._id = payload.id;
  }
  delete payload.id;

  return await apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function saveUser(userData) {
  const payload = {
    ...userData,
    enrollments: toEnrollmentArray(userData),
  };

  delete payload.enrolledCourses;
  if (payload.id && !payload._id) {
    payload._id = payload.id;
  }
  delete payload.id;

  return await apiRequest("/users", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteUser(id) {
  return await apiRequest(`/users/`, {
    method: "DELETE",
    body: JSON.stringify({ id }),
  });
}

// ---------------- STUDENT PROGRESS OPERATIONS (Student) ----------------

export async function getEnrollments() {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    return [];
  }

  const student = await getStudentById(currentUser.id);
  return student?.enrollments || [];
}

export async function enrollInCourse(courseId) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    throw new Error("Please sign in to enroll in this course.");
  }

  try {
    return await apiRequest(`/users/enroll`, {
      method: "POST",
      body: JSON.stringify({ courseId, userId: currentUser.id }),
    });
  } catch (err) {
    // Persist enrollment locally so Sadhna-authenticated learners are never blocked
    const existing = readLocalEnrollments(currentUser.id);
    if (!existing.some((item) => String(item.courseId) === String(courseId))) {
      existing.push({
        courseId: String(courseId),
        enrollmentDate: new Date().toISOString(),
        completedLessons: [],
        completedQuizzes: [],
        completed: false,
      });
      writeLocalEnrollments(currentUser.id, existing);
    }
    console.warn("Enrollment synced locally (LMS backend unavailable or token mismatch):", err?.message);
    return { ok: true, local: true };
  }
}

export async function initiateTreasuryPayment(payload) {
  const response = await fetch("/api/payment/initiate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || "Unable to start payment.");
  }
  return data;
}

export async function getTreasuryPaymentStatus(referenceId, paymentToken = "") {
  const endpoint = paymentToken
    ? `/api/payment/status?token=${encodeURIComponent(paymentToken)}`
    : `/api/payment/status/${encodeURIComponent(referenceId)}`;
  return await paymentApiRequest(endpoint);
}

export async function getTreasuryPaymentReceipt(referenceId) {
  return await paymentApiRequest(`/api/payment/receipt/${encodeURIComponent(referenceId)}`);
}

export const getCourseProgress = async (course, preloadedCourseDetails = null) => {
  if (!course) {
    return {
      completedLessons: [],
      quizPassed: false,
      progress: 0,
      completed: false,
      totalLessons: 0,
      completedCount: 0,
    };
  }

  const courseDetails = preloadedCourseDetails || (await getCourseById(course.courseId));
  const allLessonIds =
    courseDetails?.modules?.flatMap((module) =>
      (module.lessons || []).map((lesson) => String(lesson._id))
    ) || [];
  const validLessonIdSet = new Set(allLessonIds);
  const quizModuleIds = (courseDetails?.modules || [])
    .filter((module) => Array.isArray(module.quiz) && module.quiz.length > 0)
    .map((module) => String(module._id));
  const passedQuizModuleIds = new Set(
    (course.completedQuizzes || [])
      .filter((quiz) => quiz && quiz.passed)
      .map((quiz) => String(quiz.moduleId))
  );

  const totalLessons = allLessonIds.length;

  if (totalLessons === 0) {
    return {
      completedLessons: [],
      quizPassed: quizModuleIds.length === 0 || quizModuleIds.every((id) => passedQuizModuleIds.has(id)),
      progress: 100,
      completed: true,
      totalLessons: 0,
      completedCount: 0,
    };
  }

  const completedLessons = Array.isArray(course.completedLessons)
    ? [...new Set(course.completedLessons.map((lessonId) => String(lessonId)))].filter((lessonId) =>
        validLessonIdSet.has(lessonId)
      )
    : [];
  const completedCount = completedLessons.length;
  const progressPercent = Math.round((completedCount / totalLessons) * 100);
  const quizPassed =
    quizModuleIds.length === 0 ||
    quizModuleIds.every((quizModuleId) => passedQuizModuleIds.has(quizModuleId));
  const completed = completedCount >= totalLessons && quizPassed;

  return {
    completedLessons,
    quizPassed,
    progress: progressPercent,
    completed,
    totalLessons,
    completedCount,
  };
};

export async function toggleLessonCompletion(courseId, lessonId) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    throw new Error("Please sign in to save your progress.");
  }

  try {
    return await apiRequest(`/users/complete-lesson`, {
      method: "POST",
      body: JSON.stringify({ courseId, lessonId, userId: currentUser.id }),
    });
  } catch (err) {
    const existing = readLocalEnrollments(currentUser.id);
    let enrollment = existing.find((item) => String(item.courseId) === String(courseId));
    if (!enrollment) {
      enrollment = {
        courseId: String(courseId),
        enrollmentDate: new Date().toISOString(),
        completedLessons: [],
        completedQuizzes: [],
        completed: false,
      };
      existing.push(enrollment);
    }

    const lid = String(lessonId);
    const currentLessons = Array.isArray(enrollment.completedLessons)
      ? enrollment.completedLessons.map(String)
      : [];
    if (currentLessons.includes(lid)) {
      enrollment.completedLessons = currentLessons.filter((item) => item !== lid);
    } else {
      enrollment.completedLessons = [...currentLessons, lid];
    }

    writeLocalEnrollments(currentUser.id, existing);
    console.warn("Lesson progress saved locally:", err?.message);
    return { ok: true, local: true };
  }
}

export async function submitModuleQuiz(courseId, moduleId, score, passed) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    throw new Error("Please sign in to submit quizzes.");
  }

  try {
    return await apiRequest(`/users/submit-quiz`, {
      method: "POST",
      body: JSON.stringify({
        courseId,
        moduleId,
        score,
        passed,
        userId: currentUser.id,
      }),
    });
  } catch (err) {
    const existing = readLocalEnrollments(currentUser.id);
    let enrollment = existing.find((item) => String(item.courseId) === String(courseId));
    if (!enrollment) {
      enrollment = {
        courseId: String(courseId),
        enrollmentDate: new Date().toISOString(),
        completedLessons: [],
        completedQuizzes: [],
        completed: false,
      };
      existing.push(enrollment);
    }

    const quizzes = Array.isArray(enrollment.completedQuizzes)
      ? enrollment.completedQuizzes.filter((q) => String(q.moduleId) !== String(moduleId))
      : [];
    quizzes.push({
      moduleId: String(moduleId),
      score,
      passed,
      submittedAt: new Date().toISOString(),
    });
    enrollment.completedQuizzes = quizzes;

    writeLocalEnrollments(currentUser.id, existing);
    console.warn("Quiz result saved locally:", err?.message);
    return { ok: true, local: true };
  }
}

export async function passCourseQuiz(courseId) {
  throw new Error(`Quiz completion is not supported by the current backend for course ${courseId}`);
}
