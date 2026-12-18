import { ArrowLeft } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

interface AuthLocationState {
  from?: string;
}

/**
 * Clean back button for standalone auth pages that returns to the previous
 * safe page or falls back to /home without looping on protected routes.
 */
export default function AuthBackButton() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state as AuthLocationState | null) ?? null;

  const handleBack = () => {
    if (state?.from === "/checkout") {
      navigate("/cart");
      return;
    }

    if (state?.from === "/perfil" || state?.from === "/profile") {
      navigate("/home");
      return;
    }

    if (window.history.state && typeof window.history.state.idx === "number" && window.history.state.idx > 0) {
      navigate(-1);
      return;
    }

    navigate("/home");
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      aria-label="Volver atrás"
      className="fixed top-5 left-5 sm:top-6 sm:left-6 z-20 inline-flex items-center gap-2 px-4 py-2.5 bg-white/95 hover:bg-white text-[#232321] border border-neutral-300 rounded-xl shadow-sm font-rubik font-bold text-xs uppercase tracking-wider transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
    >
      <ArrowLeft size={16} strokeWidth={2.5} />
      <span>Back</span>
    </button>
  );
}
