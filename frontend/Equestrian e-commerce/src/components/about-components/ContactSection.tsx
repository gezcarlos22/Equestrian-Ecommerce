import { useState } from "react";
import { Phone, Mail, MapPin, CheckCircle2 } from "lucide-react";
import { useSiteConfig } from "../../context/SiteConfigContext";

interface FormState {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  message: string;
}

const INITIAL_FORM_STATE: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  message: "",
};

/**
 * Contact CTA banner and inquiry form inside a rounded royal-blue container.
 */
export default function ContactSection() {
  const { settings } = useSiteConfig();
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM_STATE);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const contactDetails = [
    {
      id: 1,
      icon: <Phone size={20} strokeWidth={2.2} className="text-[#4A69E2]" />,
      value: settings.contactPhone,
    },
    {
      id: 2,
      icon: <Mail size={20} strokeWidth={2.2} className="text-[#4A69E2]" />,
      value: settings.contactEmail,
    },
    {
      id: 3,
      icon: <MapPin size={20} strokeWidth={2.2} className="text-[#4A69E2]" />,
      value: settings.contactAddress,
    },
  ];

  const handleChange = (field: keyof FormState, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.firstName.trim() || !formData.email.trim() || !formData.message.trim()) {
      setError("Please fill in your name, email address, and message.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setError("");
    setSubmitted(true);
    setFormData(INITIAL_FORM_STATE);
  };

  const inputClassName =
    "w-full bg-transparent border border-white/60 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-white/60 font-open-sans focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-colors";

  return (
    <section id="contact" className="w-full py-10 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-8">
        <h2 className="text-4xl md:text-5xl font-black text-neutral-900 uppercase tracking-tight font-rubik">
          {settings.contactTitle}
        </h2>

        <div className="bg-[#4A69E2] rounded-3xl p-6 sm:p-10 md:p-12 lg:p-14 shadow-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <h3 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight leading-tight font-rubik">
                {settings.contactHeadline}
              </h3>

              <div className="flex flex-col gap-3.5">
                {contactDetails.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 bg-white rounded-full px-5 py-3 shadow-sm"
                  >
                    <span className="shrink-0 flex items-center justify-center">
                      {item.icon}
                    </span>
                    <span className="text-[#232321] font-rubik font-bold text-sm sm:text-base truncate">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7">
              {submitted ? (
                <div className="bg-white/10 border border-white/30 rounded-2xl p-8 text-center text-white flex flex-col items-center gap-3">
                  <CheckCircle2 size={40} className="text-white" />
                  <h4 className="font-rubik font-bold text-xl uppercase tracking-wide">
                    Message Sent
                  </h4>
                  <p className="font-open-sans text-sm text-white/85 max-w-md">
                    Thank you for reaching out. Our equestrian support team will reply to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 px-6 py-2.5 bg-[#232321] hover:bg-neutral-900 text-white rounded-xl text-xs font-rubik font-bold uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-first-name"
                        className="block text-xs font-medium font-open-sans text-white/90 mb-1.5"
                      >
                        First Name
                      </label>
                      <input
                        id="contact-first-name"
                        type="text"
                        placeholder="First Name"
                        value={formData.firstName}
                        onChange={(e) => handleChange("firstName", e.target.value)}
                        className={inputClassName}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-xs font-medium font-open-sans text-white/90 mb-1.5"
                      >
                        Email Address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        placeholder="Email Address"
                        value={formData.email}
                        onChange={(e) => handleChange("email", e.target.value)}
                        className={inputClassName}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="contact-last-name"
                        className="block text-xs font-medium font-open-sans text-white/90 mb-1.5"
                      >
                        Last Name
                      </label>
                      <input
                        id="contact-last-name"
                        type="text"
                        placeholder="Last Name"
                        value={formData.lastName}
                        onChange={(e) => handleChange("lastName", e.target.value)}
                        className={inputClassName}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-phone"
                        className="block text-xs font-medium font-open-sans text-white/90 mb-1.5"
                      >
                        Phone Number
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        placeholder="+1 (234) 567-890"
                        value={formData.phone}
                        onChange={(e) => handleChange("phone", e.target.value)}
                        className={inputClassName}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-medium font-open-sans text-white/90 mb-1.5"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      placeholder="Write your message here..."
                      value={formData.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      className={`${inputClassName} resize-none`}
                    />
                  </div>

                  {error && (
                    <p className="text-xs font-medium text-white bg-black/25 rounded-lg px-3 py-2">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full bg-[#232321] hover:bg-neutral-900 text-white font-rubik font-bold text-xs sm:text-sm uppercase tracking-wider py-3.5 rounded-xl shadow-md transition-all active:scale-[0.99] cursor-pointer"
                  >
                    SUBMIT
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
