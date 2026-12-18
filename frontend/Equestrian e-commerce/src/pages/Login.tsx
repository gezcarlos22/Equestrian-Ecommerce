import { useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import SocialAuthButtons from "../components/auth-components/SocialAuthButtons";
import AuthBackButton from "../components/auth-components/AuthBackButton";
import { useAuth } from "../context/AuthContext";

interface AuthLocationState {
  from?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { isAuthenticated, user, login, loginWithProvider } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as AuthLocationState | null) ?? null;

  const redirectTo = locationState?.from ?? "/home";
  const redirectMessage = locationState?.message;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});

  if (isAuthenticated && user) {
    const destination =
      user.role === "admin"
        ? redirectTo.startsWith("/admin")
          ? redirectTo
          : "/admin"
        : redirectTo.startsWith("/admin")
        ? "/home"
        : redirectTo;
    return <Navigate to={destination} replace />;
  }

  const validate = (): boolean => {
    const nextErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters long.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const result = await login(email, password);
    if (!result.ok || !result.user) {
      setErrors({ form: result.message ?? "Invalid credentials." });
      return;
    }

    const destination =
      result.user.role === "admin"
        ? redirectTo.startsWith("/admin")
          ? redirectTo
          : "/admin"
        : redirectTo.startsWith("/admin")
        ? "/home"
        : redirectTo;

    navigate(destination, { replace: true });
  };

  const handleSocialLogin = async (provider: "google" | "apple" | "facebook") => {
    await loginWithProvider(provider);
    navigate(redirectTo, { replace: true });
  };

  return (
    <section className="relative w-full min-h-screen font-sans bg-[#EAEAE6]">
      <AuthBackButton />

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen w-full">
        {/* Left image */}
        <div className="relative h-72 sm:h-96 lg:h-auto overflow-hidden">
          <img
            src="/promo-sale.jpg"
            alt="Equestrian rider jumping"
            className="w-full h-full object-cover object-center"
          />
        </div>

        {/* Right form */}
        <div className="flex flex-col justify-center items-center p-6 sm:p-10 lg:p-16">
          <div className="w-full max-w-md flex flex-col">
            <div className="flex justify-center mb-6">
              <img src="/logo.png" alt="Equestrian store logo" className="h-24 w-auto object-contain" />
            </div>

            {redirectMessage && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-[#4A69E2]/10 border border-[#4A69E2]/30 text-[#232321] text-sm font-open-sans font-medium flex items-start gap-2.5">
                <AlertCircle size={18} className="text-[#4A69E2] shrink-0 mt-0.5" />
                <span>{redirectMessage}</span>
              </div>
            )}

            <h1 className="text-3xl font-extrabold font-rubik text-[#232321] mb-1">
              Login
            </h1>

            <div className="mb-5">
              <button
                type="button"
                onClick={() => setShowForgotHelp((prev) => !prev)}
                className="text-sm font-open-sans underline text-neutral-700 hover:text-black cursor-pointer"
              >
                Forgot your password?
              </button>
              {showForgotHelp && (
                <div className="mt-2 text-xs text-neutral-700 bg-white/80 rounded-xl p-3 border border-neutral-300 space-y-1">
                  <p>
                    <span className="font-bold">Customer:</span> demo@equestrian.com / Rider123!
                  </p>
                  <p>
                    <span className="font-bold text-[#4A69E2]">Admin:</span> admin@equestrian.com / Admin123!
                  </p>
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email || errors.form) setErrors({});
                  }}
                  placeholder="Email"
                  aria-label="Email"
                  className={`w-full px-4 py-3 border rounded-xl text-sm font-open-sans bg-transparent text-[#232321] placeholder:text-neutral-500 focus:outline-none focus:ring-1 transition-colors ${
                    errors.email
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-neutral-600 focus:border-black focus:ring-black"
                  }`}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 font-medium mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password || errors.form) setErrors({});
                    }}
                    placeholder="Password"
                    aria-label="Password"
                    className={`w-full pl-4 pr-11 py-3 border rounded-xl text-sm font-open-sans bg-transparent text-[#232321] placeholder:text-neutral-500 focus:outline-none focus:ring-1 transition-colors ${
                      errors.password
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-neutral-600 focus:border-black focus:ring-black"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-black cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600 font-medium mt-1">{errors.password}</p>
                )}
              </div>

              <label className="flex items-start gap-2.5 text-xs sm:text-sm font-open-sans text-[#232321] cursor-pointer select-none my-1">
                <input
                  type="checkbox"
                  checked={keepLoggedIn}
                  onChange={(e) => setKeepLoggedIn(e.target.checked)}
                  className="mt-0.5 w-4 h-4 rounded border-neutral-600 accent-[#232321]"
                />
                <span>
                  Keep me logged in - applies to all log in options below.{" "}
                  <span className="underline">More info</span>
                </span>
              </label>

              {errors.form && (
                <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                  {errors.form}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3.5 px-5 bg-[#232321] hover:bg-black text-white rounded-xl font-rubik font-bold text-xs uppercase tracking-wider flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>EMAIL LOGIN</span>
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="mt-4">
              <SocialAuthButtons onProviderClick={handleSocialLogin} />
            </div>

            <p className="text-xs font-open-sans text-neutral-700 mt-4 leading-relaxed">
              By clicking &apos;Log In&apos; you agree to our website Terms &amp; Conditions, Privacy Notice and Terms &amp; Conditions.
            </p>

            <p className="text-sm font-open-sans text-[#232321] mt-5 text-center">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                state={locationState}
                className="font-bold text-[#4A69E2] hover:underline"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
