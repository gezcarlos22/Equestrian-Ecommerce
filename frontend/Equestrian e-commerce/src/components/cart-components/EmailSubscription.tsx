import { useState } from 'react';

export default function EmailSubscription() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Por favor ingresa un email');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Por favor ingresa un email válido');
      return;
    }

    setSubmitted(true);
    setEmail('');

    setTimeout(() => {
      setSubmitted(false);
    }, 3000);
  };

  return (
    <div className="relative w-full h-80 md:h-[365px] rounded-[48px] overflow-hidden shadow-lg my-6">
      <img
        src="/baner-sub.jpg"
        alt="Suscripción a newsletter"
        className="w-full h-full object-cover object-left"
      />

      <div className="absolute inset-0 flex items-center px-[64px]">
        <div className="w-full max-w-md px-6">
          <div className="mb-6">
            <h2 className="text-3xl md:text-5xl font-extrabold font-rubik text-black uppercase mb-2">
              Join our Club & get 15% off
            </h2>
            <p className="text-black font-open-sans">
              Sign up for free! Join the community.
            </p>
          </div>

          {submitted ? (
            <div className="bg-green-500 text-white rounded-lg p-4 text-center font-semibold animate-pulse">
              ¡Suscripción exitosa! Revisa tu email
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-row w-full gap-4">
              <div className="relative w-full">
                  <input
                  type="email"
                  value={email}
                  placeholder="Email address"
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex w-full px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:border-black font-open-sans"
                />
              </div>

              {error && (
                <p className="text-gray-300 text-sm font-medium">{error}</p>
              )}

              <button 
                type="submit"
                className="px-6 py-3 bg-black border border-black text-white rounded-xl text-sm font-medium hover:bg-white hover:text-black transition-colors font-open-sans whitespace-nowrap"
              >
                APPLY
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}