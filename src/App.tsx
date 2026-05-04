import { useEffect, useState } from "react";
import type { UserProfile, Course } from "./types";
import VARKQuiz from "./components/VARKQuiz";
import Dashboard from "./components/Dashboard";
import CourseContent from "./components/CourseContent";
import AuthPage from "./components/AuthPage";
import type { AuthUser } from "./api";
import { getCurriculumCourses, getLatestVarkProfile, logout, me, saveVarkProfile } from "./api";

type Page = "quiz" | "dashboard" | "course";

export default function App() {
  const [page, setPage] = useState<Page>("quiz");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    async function bootstrap() {
      try {
        const current = await me();
        setAuthUser(current);
      } catch {
        logout();
        setAuthUser(null);
      } finally {
        setBooting(false);
      }
    }
    void bootstrap();
  }, []);

  useEffect(() => {
    async function loadLatestProfile() {
      if (!authUser) {
        setCourses([]);
        return;
      }

      try {
        const liveCourses = await getCurriculumCourses(7);
        setCourses(liveCourses);
      } catch {
        setCourses([]);
      }

      try {
        const latest = await getLatestVarkProfile();
        if (latest) {
          setProfile(latest);
          setPage("dashboard");
          return;
        }
      } catch {
        // API hatasi durumda quiz ekranina devam edilir.
      }
      setProfile(null);
      setSelectedCourse(null);
      setPage("quiz");
    }
    void loadLatestProfile();
  }, [authUser]);

  const handleQuizComplete = async (p: UserProfile) => {
    setProfile(p);
    setPage("dashboard");
    try {
      await saveVarkProfile(p);
    } catch {
      // Profil yerelde gorunsun, API hatasi akisi kesmesin.
    }
  };

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setPage("course");
  };

  const handleResetProfile = () => {
    setProfile(null);
    setSelectedCourse(null);
    setPage("quiz");
  };

  const handleLogout = () => {
    logout();
    setAuthUser(null);
    setProfile(null);
    setSelectedCourse(null);
    setPage("quiz");
  };

  if (booting) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-300" style={{ background: "#050d1a" }}>
        Yukleniyor...
      </div>
    );
  }

  if (!authUser) {
    return <AuthPage onAuthenticated={setAuthUser} />;
  }

  if (page === "quiz") return <VARKQuiz onComplete={handleQuizComplete} initialName={authUser.name} />;
  if (page === "dashboard" && profile)
    return (
      <Dashboard
        profile={profile}
        courses={courses}
        onSelectCourse={handleSelectCourse}
        onResetProfile={handleResetProfile}
        onLogout={handleLogout}
      />
    );
  if (page === "course" && profile && selectedCourse)
    return <CourseContent course={selectedCourse} profile={profile} onBack={() => setPage("dashboard")} />;
  return <VARKQuiz onComplete={handleQuizComplete} initialName={authUser.name} />;
}
