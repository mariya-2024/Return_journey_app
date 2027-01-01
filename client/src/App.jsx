import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import { MotionConfig, motion } from "motion/react";
import { AuthProvider, useAuth } from "./contexts/AuthContext.jsx";
import DriverJourneysPage from "./pages/DriverJourneysPage.jsx";
import PassengerSearchPage from "./pages/PassengerSearchPage.jsx";
import BookingDashboardPage from "./pages/BookingDashboardPage.jsx";

function SiteHeader() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      navigate("/");
    } catch {
      setLogoutError("We couldn't sign you out. Please try again.");
    }
  }

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Return Journey home">
        <span className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" role="presentation">
            <path d="M7 21h18M10 21l3-9h7l3 9M14 12l-2-4h8l-2 4" />
            <circle cx="11" cy="21" r="2.2" />
            <circle cx="21" cy="21" r="2.2" />
          </svg>
        </span>
        <span>Return Journey</span>
      </Link>

      <nav className="main-nav" aria-label="Main navigation">
        {user ? (
          <>
            {user.role === "passenger" && (
              <>
                <Link className="nav-link" to="/passenger/search">Find a ride</Link>
                <Link className="nav-link" to="/passenger/bookings">Bookings</Link>
              </>
            )}
            {user.role === "driver" && (
              <>
                <Link className="nav-link" to="/driver/journeys">Journeys</Link>
                <Link className="nav-link" to="/driver/bookings">Requests</Link>
              </>
            )}
            <Link className="nav-link" to="/profile">
              {user.name}
            </Link>
            <button type="button" className="nav-button" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          !loading && (
            <>
              <Link className="nav-link" to="/login">
                Log in
              </Link>
              <Link className="nav-button" to="/register">
                Create account
              </Link>
            </>
          )
        )}
        {logoutError && <span className="nav-error" role="alert">{logoutError}</span>}
      </nav>
    </header>
  );
}

function TravelIllustration() {
  return (
    <div className="travel-stage" aria-label="Animated illustration of a taxi travelling along a blue road">
      <div className="sky-orb sky-orb-one" aria-hidden="true" />
      <div className="sky-orb sky-orb-two" aria-hidden="true" />

      <svg
        className="travel-illustration"
        viewBox="0 0 620 430"
        role="img"
        aria-labelledby="travel-title travel-description"
      >
        <title id="travel-title">Return Journey taxi</title>
        <desc id="travel-description">
          A blue and yellow taxi moves through a roadside scene with trees and hills.
        </desc>

        <g className="hills" aria-hidden="true">
          <path d="M18 250C78 174 145 183 207 248Z" fill="#d9eafa" />
          <path d="M172 250c78-122 179-119 249 0Z" fill="#c9e1f6" />
          <path d="M380 250c69-92 153-96 220-2Z" fill="#dcecf8" />
        </g>

        <g className="scenery scenery-back" aria-hidden="true">
          <g transform="translate(58 188)">
            <rect x="0" y="36" width="8" height="42" rx="4" fill="#7697b5" />
            <circle cx="4" cy="30" r="24" fill="#a8cbe7" />
          </g>
          <g transform="translate(514 175)">
            <rect x="0" y="39" width="8" height="48" rx="4" fill="#7697b5" />
            <circle cx="4" cy="30" r="27" fill="#96bddf" />
          </g>
        </g>

        <path
          d="M0 274C128 264 238 280 360 270c104-9 174-9 260 6v154H0Z"
          fill="#eef5fc"
        />
        <path
          d="M0 300c118 10 231-4 343 5 94 8 187 7 277-3v128H0Z"
          fill="#7aadd3"
        />
        <path
          d="M0 321c126 8 248-7 368 4 94 9 180 5 252-3"
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="32 28"
          className="road-lines"
        />

        <g className="scenery scenery-front" aria-hidden="true">
          <g transform="translate(34 292)">
            <rect x="0" y="26" width="7" height="45" rx="3" fill="#547895" />
            <circle cx="3" cy="20" r="21" fill="#7ca9ca" />
          </g>
          <g transform="translate(568 280)">
            <rect x="0" y="30" width="8" height="54" rx="4" fill="#547895" />
            <circle cx="4" cy="22" r="24" fill="#70a0c5" />
          </g>
        </g>

        <g className="taxi" transform="translate(138 236)">
          <ellipse cx="176" cy="86" rx="150" ry="18" fill="#477695" opacity=".16" />
          <path
            d="M43 47h236c18 0 32 13 35 30l5 26H22l7-38c2-10 7-18 14-18Z"
            fill="#f4b83f"
          />
          <path d="M73 47 108 12h125l48 35Z" fill="#fff" />
          <path d="M91 47 117 18h55v29Z" fill="#8bb4d2" />
          <path d="M178 18h48l43 29H178Z" fill="#70a2c5" />
          <path d="M108 12h125l10 8H99Z" fill="#102a4c" />
          <rect x="70" y="40" width="203" height="9" rx="4" fill="#d99b27" />
          <rect x="193" y="5" width="18" height="18" rx="4" fill="#1762b3" />
          <rect x="153" y="4" width="18" height="18" rx="4" fill="#1762b3" />
          <circle cx="76" cy="101" r="24" fill="#102a4c" />
          <circle cx="76" cy="101" r="11" fill="#b9d2e5" />
          <circle cx="278" cy="101" r="24" fill="#102a4c" />
          <circle cx="278" cy="101" r="11" fill="#b9d2e5" />
          <rect x="37" y="69" width="28" height="13" rx="5" fill="#fff3c4" />
          <rect x="300" y="69" width="18" height="13" rx="5" fill="#da6b57" />
          <text x="176" y="82" textAnchor="middle" fill="#102a4c" fontSize="17" fontWeight="800">
            RETURN
          </text>
        </g>
      </svg>
    </div>
  );
}

function LandingPage() {
  const [selectedRole, setSelectedRole] = useState(null);

  return (
    <main className="landing-main">
      <motion.section
        className="hero-copy"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: "easeOut" }}
        aria-labelledby="welcome-title"
      >
        <span className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          Shared routes. Fair fares.
        </span>
        <h1 id="welcome-title">
          The smarter way to <span>return.</span>
        </h1>
        <p className="hero-lead">
          Connect with people travelling the same direction. Drivers share the
          return, passengers find a better fare.
        </p>

        <div className="role-picker" aria-label="Choose your role">
          <button
            type="button"
            className={`role-card ${selectedRole === "passenger" ? "is-selected" : ""}`}
            aria-pressed={selectedRole === "passenger"}
            onClick={() => setSelectedRole("passenger")}
          >
            <span className="role-icon role-icon-passenger" aria-hidden="true">
              P
            </span>
            <span>
              <strong>I need a ride</strong>
              <small>I'm a passenger</small>
            </span>
            <span className="role-arrow" aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            className={`role-card ${selectedRole === "driver" ? "is-selected" : ""}`}
            aria-pressed={selectedRole === "driver"}
            onClick={() => setSelectedRole("driver")}
          >
            <span className="role-icon role-icon-driver" aria-hidden="true">
              D
            </span>
            <span>
              <strong>I am returning</strong>
              <small>I'm a driver</small>
            </span>
            <span className="role-arrow" aria-hidden="true">→</span>
          </button>
        </div>

        {selectedRole && (
          <motion.div
            className="selection-action"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link
              className="button button-primary"
              to={`/register?role=${selectedRole}`}
            >
              Continue as {selectedRole}
              <span aria-hidden="true">→</span>
            </Link>
          </motion.div>
        )}
      </motion.section>

      <motion.section
        className="hero-visual"
        initial={{ opacity: 0, scale: 0.96, x: 20 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        transition={{ duration: 0.8, delay: 0.12, ease: "easeOut" }}
        aria-label="Journey illustration"
      >
        <TravelIllustration />
      </motion.section>
    </main>
  );
}

function AuthPage({ mode }) {
  const [searchParams] = useSearchParams();
  const roleParam = searchParams.get("role");
  const role = roleParam === "driver" ? "driver" : "passenger";
  const isRegister = mode === "register";
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to="/profile" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const account = Object.fromEntries(formData.entries());

    try {
      if (isRegister) {
        await register({ ...account, role });
      } else {
        await login({ email: account.email, password: account.password });
      }
      navigate("/profile", { replace: true });
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ??
          "We couldn't connect to the service. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <span className="eyebrow">{isRegister ? "Join Return Journey" : "Welcome back"}</span>
        <h1 id="auth-title">{isRegister ? "Create your account" : "Log in"}</h1>
        {isRegister && (
          <p className="auth-role">
            You selected <strong>{role}</strong>.
          </p>
        )}
        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <label className="form-field">
                <span>Full name</span>
                <input name="name" autoComplete="name" minLength="2" maxLength="80" required />
              </label>
              <label className="form-field">
                <span>Phone number <small>(optional)</small></span>
                <input name="phone" type="tel" autoComplete="tel" maxLength="24" />
              </label>
              {role === "driver" && (
                <>
                  <label className="form-field">
                    <span>Vehicle type</span>
                    <input name="vehicleType" maxLength="60" required />
                  </label>
                  <label className="form-field">
                    <span>Vehicle number <small>(optional)</small></span>
                    <input name="vehicleNumber" maxLength="24" />
                  </label>
                </>
              )}
            </>
          )}
          <label className="form-field">
            <span>Email address</span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              maxLength="254"
              required
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={isRegister ? "10" : undefined}
              maxLength="72"
              required
            />
            {isRegister && <small className="field-hint">Use at least 10 characters.</small>}
          </label>
          {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
          <button className="button button-primary form-submit" disabled={isSubmitting}>
            {isSubmitting ? "Please wait…" : isRegister ? "Create account" : "Log in"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Return Journey?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Log in" : "Create account"}
          </Link>
        </p>
      </section>
    </main>
  );
}

function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setErrorMessage("");
    setIsSaving(true);
    const profile = Object.fromEntries(new FormData(event.currentTarget).entries());

    try {
      await updateProfile(profile);
      setMessage("Your profile has been updated.");
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ??
          "We couldn't save your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="profile-title">
        <span className="eyebrow">{user.role} account</span>
        <h1 id="profile-title">Your profile</h1>
        <p className="profile-email">{user.email}</p>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Full name</span>
            <input name="name" defaultValue={user.name} minLength="2" maxLength="80" required />
          </label>
          <label className="form-field">
            <span>Phone number</span>
            <input name="phone" type="tel" defaultValue={user.phone} maxLength="24" />
          </label>
          {user.role === "driver" && (
            <>
              <label className="form-field">
                <span>Vehicle type</span>
                <input name="vehicleType" defaultValue={user.vehicleType} maxLength="60" />
              </label>
              <label className="form-field">
                <span>Vehicle number</span>
                <input name="vehicleNumber" defaultValue={user.vehicleNumber} maxLength="24" />
              </label>
            </>
          )}
          {message && <p className="form-success" role="status">{message}</p>}
          {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
          <button className="button button-primary form-submit" disabled={isSaving}>
            {isSaving ? "Saving…" : "Save profile"}
          </button>
        </form>
      </section>
    </main>
  );
}

function ProtectedProfile() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <main className="auth-page"><p className="loading-message">Loading account…</p></main>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <ProfilePage />;
}

function ProtectedDriverJourneys() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <main className="auth-page"><p className="loading-message">Loading account…</p></main>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.role !== "driver") {
    return <Navigate to="/profile" replace />;
  }

  return <DriverJourneysPage />;
}

function ProtectedPassengerSearch() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <main className="auth-page"><p className="loading-message">Loading account…</p></main>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (user.role !== "passenger") {
    return <Navigate to="/profile" replace />;
  }
  return <PassengerSearchPage />;
}

function ProtectedBookings({ role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <main className="auth-page"><p className="loading-message">Loading account…</p></main>;
  }
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (user.role !== role) {
    return <Navigate to="/profile" replace />;
  }
  return <BookingDashboardPage role={role} />;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider>
          <ScrollToTop />
          <div className="app-shell">
            <SiteHeader />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<AuthPage mode="login" />} />
              <Route path="/register" element={<AuthPage mode="register" />} />
              <Route path="/profile" element={<ProtectedProfile />} />
              <Route path="/driver/journeys" element={<ProtectedDriverJourneys />} />
              <Route path="/passenger/search" element={<ProtectedPassengerSearch />} />
              <Route path="/passenger/bookings" element={<ProtectedBookings role="passenger" />} />
              <Route path="/driver/bookings" element={<ProtectedBookings role="driver" />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  );
}
