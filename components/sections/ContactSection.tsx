// SECTION START: CONTACT_AND_ENQUIRY
// COMPONENT: ContactSection
// SECTION ID: contact
// ADMIN EDIT PATH: Admin > Contact Information Editor
// CODE EDIT FILE: components/sections/ContactSection.tsx
// DATA DEPENDENCIES: content.contact, content.courses, content.theme

'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import type { SiteContent } from '@/lib/cms-types';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  safeExternalUrl,
} from '@/src/config/siteConfig';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface ContactSectionProps {
  content: SiteContent;
  selectedCourse: string;
  onSelectCourse: (courseName: string) => void;
}

export function ContactSection({
  content,
  selectedCourse,
  onSelectCourse,
}: ContactSectionProps) {
  const [studentName, setStudentName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const courseName = selectedCourse;
  const setCourseName = onSelectCourse;
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedData, setSubmittedData] = useState<{
    studentName: string;
    courseName: string;
    mobileNumber: string;
  } | null>(null);

  const enabledCourses = [...content.courses]
    .filter((c) => c.enabled)
    .sort((a, b) => a.order - b.order);

  const telUrl = buildTelUrl(content.contact.phone);
  const directWhatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappDefaultMessage
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = studentName.trim();
    const cleanMobile = mobileNumber.replace(/\D/g, '');
    const cleanCourse = courseName.trim();

    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanMobile.length < 10 || cleanMobile.length > 13) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!cleanCourse) {
      setError('Please select a course of interest.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: cleanName,
          mobileNumber: mobileNumber.trim(),
          courseName: cleanCourse,
          message: message.trim(),
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'Unable to submit enquiry. Please try again.');
      } else {
        setSubmittedData({
          studentName: cleanName,
          courseName: cleanCourse,
          mobileNumber: mobileNumber.trim(),
        });
        setStudentName('');
        setMobileNumber('');
        setMessage('');
      }
    } catch {
      setError('Network error. Please check your connection or enquire via WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  const submittedWhatsappUrl = submittedData
    ? buildWhatsAppUrl(
        content.contact.whatsappNumber,
        `Hello ${content.contact.instituteName}, my name is ${submittedData.studentName} (${submittedData.mobileNumber}). I just submitted an admission enquiry for ${submittedData.courseName}.`
      )
    : directWhatsappUrl;

  return (
    <section id="contact" className="py-10 md:py-14 bg-[#eef3fb]">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-6">
        <ScrollReveal theme={content.theme} className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 md:gap-6">
            <span className="hidden sm:block h-[2px] flex-1 max-w-[160px] bg-gradient-to-r from-transparent to-[#1d4ed8]/60" />
            <h2 className="font-display font-extrabold text-[clamp(1.45rem,2.7vw,2.15rem)] text-[#081548] tracking-tight text-balance">
              {content.contact.enquiryTitle}
            </h2>
            <span className="hidden sm:block h-[2px] flex-1 max-w-[160px] bg-gradient-to-l from-transparent to-[#1d4ed8]/60" />
          </div>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            {content.contact.enquirySubtitle}
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Contact Details Card */}
          <ScrollReveal theme={content.theme} className="lg:col-span-5">
            <div className="h-full rounded-2xl bg-gradient-to-br from-[#081548] via-[#0e2269] to-[#2e1065] text-white p-6 sm:p-7 shadow-xl shadow-blue-950/15 flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <div>
                  <h3 className="font-display font-extrabold text-2xl">
                    Visit {content.contact.instituteName}
                  </h3>
                  <p className="mt-1 text-sm text-blue-100/85">
                    {content.contact.subtitle}
                  </p>
                </div>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5 text-[#ffd426]" />
                    </span>
                    <div>
                      <div className="font-bold text-white">Institute Address</div>
                      <p className="text-blue-100/90 leading-relaxed mt-0.5">
                        {content.contact.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      <Phone className="w-5 h-5 text-[#ffd426]" />
                    </span>
                    <div>
                      <div className="font-bold text-white">Phone & WhatsApp</div>
                      <a
                        href={telUrl}
                        className="text-blue-100 hover:text-[#ffd426] font-semibold tabular-nums mt-0.5 inline-block transition-colors"
                      >
                        +91 {content.contact.phone.replace(/\D/g, '').slice(-10)}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      <Clock className="w-5 h-5 text-[#ffd426]" />
                    </span>
                    <div>
                      <div className="font-bold text-white">Institute Timings</div>
                      <p className="text-blue-100/90 mt-0.5">{content.contact.timings}</p>
                    </div>
                  </div>

                  {content.contact.email && (
                    <div className="flex items-start gap-3">
                      <span className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                        <Mail className="w-5 h-5 text-[#ffd426]" />
                      </span>
                      <div>
                        <div className="font-bold text-white">Email</div>
                        <a
                          href={`mailto:${content.contact.email}`}
                          className="text-blue-100 hover:text-[#ffd426] mt-0.5 inline-block break-all transition-colors"
                        >
                          {content.contact.email}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={telUrl}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#ffd426] hover:bg-[#facc15] text-[#081548] font-bold text-sm transition-transform hover:scale-[1.02] klik-shine"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call Now</span>
                </a>
                <a
                  href={safeExternalUrl(content.contact.googleMapsUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/12 hover:bg-white/22 border border-white/20 text-white font-bold text-sm transition-colors"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>
          </ScrollReveal>

          {/* Admission Enquiry Form */}
          <ScrollReveal theme={content.theme} delay={0.06} className="lg:col-span-7">
            <div className="h-full bg-white rounded-2xl border border-slate-200/90 shadow-lg shadow-blue-950/5 p-6 sm:p-7">
              {submittedData ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="font-display font-extrabold text-2xl text-[#081548]">
                    Enquiry Received!
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 max-w-md leading-relaxed">
                    Thank you, <strong>{submittedData.studentName}</strong>. Your enquiry for{' '}
                    <strong>{submittedData.courseName}</strong> has been saved. Our team will
                    contact you on <strong className="tabular-nums">{submittedData.mobileNumber}</strong>.
                  </p>
                  <div className="flex flex-wrap justify-center gap-3 pt-2">
                    <a
                      href={submittedWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors klik-shine"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Continue on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedData(null)}
                      className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#081548] font-bold text-sm cursor-pointer"
                    >
                      Submit Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="enquiry-name"
                        className="block text-sm font-semibold text-[#081548] mb-1.5"
                      >
                        Student Name <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="enquiry-name"
                        type="text"
                        required
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="enquiry-mobile"
                        className="block text-sm font-semibold text-[#081548] mb-1.5"
                      >
                        Mobile Number <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="enquiry-mobile"
                        type="tel"
                        required
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        placeholder="e.g. 9876543210"
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-course"
                      className="block text-sm font-semibold text-[#081548] mb-1.5"
                    >
                      Select Course <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="enquiry-course"
                      required
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8]"
                    >
                      <option value="">Choose a course or service...</option>
                      <optgroup label="Computer Courses">
                        {enabledCourses.map((c) => (
                          <option key={c.id} value={c.name}>
                            {c.name} ({c.category})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Computer Repair, Sales & Service">
                        <option value="Laptop & Desktop Repair">Laptop &amp; Desktop Repair</option>
                        <option value="Computer Sales & Availability">Computer Sales &amp; Availability</option>
                        <option value="Printer Sales & Service">Printer Sales &amp; Service</option>
                        <option value="CCTV Installation & Service">CCTV Installation &amp; Service</option>
                        <option value="Networking & Wi-Fi Setup">Networking &amp; Wi-Fi Setup</option>
                        <option value="Accessories & Components">Accessories &amp; Components</option>
                      </optgroup>
                      <optgroup label="General & Offers">
                        <option value="1 + 1 Special Offer Enquiry">
                          1 + 1 Special Offer Enquiry
                        </option>
                        <option value="General Admission Enquiry">
                          General Admission Enquiry
                        </option>
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-message"
                      className="block text-sm font-semibold text-[#081548] mb-1.5"
                    >
                      Message (Optional)
                    </label>
                    <textarea
                      id="enquiry-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ask about preferred batch timing, syllabus, or admission offer..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/70 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1d4ed8]/30 focus:border-[#1d4ed8] resize-none"
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700 font-medium"
                    >
                      {error}
                    </div>
                  )}

                  <div className="pt-1 flex flex-col sm:flex-row gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#081548] via-[#11329e] to-[#4f46e5] text-white font-display font-bold text-sm sm:text-base shadow-md klik-shine hover:brightness-110 active:scale-[0.98] disabled:opacity-60 transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>{submitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                    </button>

                    <a
                      href={buildWhatsAppUrl(
                        content.contact.whatsappNumber,
                        courseName
                          ? `Hello ${content.contact.instituteName}, I want to enquire about ${courseName}.`
                          : content.contact.whatsappDefaultMessage
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition-colors klik-shine whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp Enquiry</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
// SECTION END: CONTACT_AND_ENQUIRY
