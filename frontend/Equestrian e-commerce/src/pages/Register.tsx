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
const PASSWORD_POLICY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export default function RegisterPage() {
  const { isAuthenticated, register, loginWithProvider } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = (location.state as AuthLocationState | null) ?? null;

  const redirectTo = locationState?.from ?? "/home";
  const redirectMessage = locationState?.message;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [keepLoggedIn, setKeepLoggedIn] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<{
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    acceptTerms?: string;
    form?: string;
  }>({});

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const validate = (): boolean => {
    const nextErrors: typeof errors = {};

    if (!firstName.trim()) {
      nextErrors.firstName = "First name is required.";
    }
    if (!lastName.trim()) {
      nextErrors.lastName = "Last name is required.";
    }
    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (!PASSWORD_POLICY_REGEX.test(password)) {
      nextErrors.password =
        "Password must be at least 8 characters with uppercase, lowercase, number, and special character.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    if (!acceptTerms) {
      nextErrors.acceptTerms = "You must accept the Terms & Conditions to register.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const result = await register({
      firstName,
      lastName,
      email,
      password,
    });

    if (!result.ok) {
      setErrors({ form: result.message ?? "Could not create account." });
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  const handleSocialLogin = async (provider: "google" | "apple" | "facebook") => {
    await loginWithProvider(provider);
    navigate(redirectTo, { replace: true });
  };

  const inputBaseClass =
    "w-full px-4 py-3 border rounded-xl text-sm font-open-sans bg-transparent text-[#232321] placeholder:text-neutral-500 focus:outline-none focus:ring-1 transition-colors";

  return (
    <section className="relative w-full min-h-screen font-sans bg-[#EAEAE6]">
      <AuthBackButton />

      <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen w-full">
        {/* Left form */}
        <div className="flex flex-col justify-center items-center px-6 pt-20 pb-10 sm:px-10 sm:pt-20 sm:pb-12 lg:px-16 lg:pt-20 lg:pb-14 order-2 lg:order-1">
          <div className="w-full max-w-md flex flex-col">
            {redirectMessage && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-[#4A69E2]/10 border border-[#4A69E2]/30 text-[#232321] text-sm font-open-sans font-medium flex items-start gap-2.5">
                <AlertCircle size={18} className="text-[#4A69E2] shrink-0 mt-0.5" />
                <span>{redirectMessage}</span>
              </div>
            )}

            <h1 className="text-3xl font-extrabold font-rubik text-[#232321] mb-1">
              Register
            </h1>
            <p className="text-sm font-open-sans text-[#232321] mb-4">Sign up with</p>

            <SocialAuthButtons onProviderClick={handleSocialLogin} />

            <div className="my-4 text-sm font-bold font-rubik text-[#232321] uppercase">
              OR
            </div>

            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
              {/* Your Name */}
              <h2 className="text-lg font-extrabold font-rubik text-[#232321]">
                Your Name
              </h2>

              <div>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (errors.firstName || errors.form) {
                      setErrors((prev) => ({ ...prev, firstName: undefined, form: undefined }));
                    }
                  }}
                  placeholder="First Name"
                  aria-label="First Name"
                  className={`${inputBaseClass} ${
                    errors.firstName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-neutral-600 focus:border-black focus:ring-black"
                  }`}
                />
                {errors.firstName && (
                  <p className="text-xs text-red-600 font-medium mt-1">{errors.firstName}</p>
                )}
              </div>

              <div>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (errors.lastName || errors.form) {
                      setErrors((prev) => ({ ...prev, lastName: undefined, form: undefined }));
                    }
                  }}
                  placeholder="Last Name"
                  aria-label="Last Name"
                  className={`${inputBaseClass} ${
                    errors.lastName
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                      : "border-neutral-600 focus:border-black focus:ring-black"
                  }`}
                />
                {errors.lastName && (
                  <p className="text-xs text-red-600 font-medium mt-1">{errors.lastName}</p>
                )}
              </div>

              {/* Login Details */}
              <h2 className="text-lg font-extrabold font-rubik text-[#232321] mt-2">
                Login Details
              </h2>

              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email || errors.form) {
                      setErrors((prev) => ({ ...prev, email: undefined, form: undefined }));
                    }
                  }}
                  placeholder="Email"
                  aria-label="Email"
                  className={`${inputBaseClass} ${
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
                      if (errors.password || errors.form) {
                        setErrors((prev) => ({ ...prev, password: undefined, form: undefined }));
                      }
                    }}
                    placeholder="Password"
                    aria-label="Password"
                    className={`${inputBaseClass} pr-11 ${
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
                <p className="text-[11px] font-open-sans text-neutral-600 mt-1">
                  Minimum 8 characters with at least one uppercase, one lowercase, one special character and a number
                </p>
                {errors.password && (
                  <p className="text-xs text-red-600 font-medium mt-1">{errors.password}</p>
                )}
              </div>

              <div>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (errors.confirmPassword || errors.form) {
                        setErrors((prev) => ({ ...prev, confirmPassword: undefined, form: undefined }));
                      }
                    }}
                    placeholder="Confirm Password"
                    aria-label="Confirm Password"
                    className={`${inputBaseClass} pr-11 ${
                      errors.confirmPassword
                        ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                        : "border-neutral-600 focus:border-black focus:ring-black"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-600 hover:text-black cursor-pointer"
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs text-red-600 font-medium mt-1">{errors.confirmPassword}</p>
                )}
              </div>

              <div className="mt-1">
                <label className="flex items-start gap-2.5 text-xs font-open-sans text-[#232321] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={(e) => {
                      setAcceptTerms(e.target.checked);
                      if (errors.acceptTerms) setErrors((prev) => ({ ...prev, acceptTerms: undefined }));
                    }}
                    className="mt-0.5 w-4 h-4 rounded border-neutral-600 accent-[#232321]"
                  />
                  <span>
                    By clicking &apos;Register&apos; you agree to our website Terms &amp; Conditions, Privacy Notice and Terms &amp; Conditions.
                  </span>
                </label>
                {errors.acceptTerms && (
                  <p className="text-xs text-red-600 font-medium mt-1">{errors.acceptTerms}</p>
                )}
              </div>

              <label className="flex items-start gap-2.5 text-xs font-open-sans text-[#232321] cursor-pointer select-none mb-2">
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
                <span>REGISTER</span>
                <ArrowRight size={18} />
              </button>
            </form>

            <p className="text-sm font-open-sans text-[#232321] mt-5 text-center">
              Already have an account?{" "}
              <Link
                to="/login"
                state={locationState}
                className="font-bold text-[#4A69E2] hover:underline"
              >
                Login
              </Link>
            </p>
          </div>
        </div>

        {/* Right image */}
        <div className="relative h-72 sm:h-96 lg:h-auto overflow-hidden order-1 lg:order-2">
          <img
            src="/hero.jpg"
            alt="Equestrian rider with horse"
            className="w-full h-full object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
