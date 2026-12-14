import type { Metadata } from "next";
import { Phone, Mail, MessageCircle, MapPin, Clock } from "lucide-react";
import { SubpageHero } from "@/components/SubpageHero";
import { ContactForm } from "@/components/ContactForm";
import { Reveal } from "@/components/MotionProvider";

export const metadata: Metadata = {
  title: "Contact — Medivanta Pharmacy",
  description: "We’re here to help.",
};

const CONTACT_ITEMS = [
  {
    icon: Phone,
    label: "Phone",
    value: "+1 (512) 555-0147",
    href: "tel:+15125550147",
  },
  {
    icon: Mail,
    label: "Email",
    value: "hello@medivanta.example",
    href: "mailto:hello@medivanta.example",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "+1 (512) 555-0147",
    href: "tel:+15125550147",
  },
  {
    icon: MapPin,
    label: "Address",
    value: "2100 Guadalupe St, Austin, TX 78705, USA",
  },
  {
    icon: Clock,
    label: "Hours",
    value: "Daily, 8:00 AM–11:00 PM (demo hours)",
  },
];

export default function ContactPage() {
  return (
    <>
      <SubpageHero
        scriptSubtitle="contact us"
        title="We’re here to help."
        description="Reach out with general questions, product availability inquiries, or store hours information."
      />

      <section className="py-14 sm:py-20 bg-white">
        <div className="mx-auto max-w-[1380px] px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Details */}
          <Reveal className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#ddeffc] p-7 sm:p-9">
              <h2 className="font-serif text-[32px] leading-[1.1] text-[#0e1c33]">
                Get in touch directly.
              </h2>
              <p className="mt-2 text-[15px] leading-[1.6] text-[#5a6a80]">
                For prescription submissions, please use only our verified
                secure channel or call your local store.
              </p>

              <div className="mt-7 space-y-5">
                {CONTACT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#0b1f3f]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-[12px] font-semibold uppercase tracking-wider text-[#e4682c]">
                          {item.label}
                        </div>
                        {item.href ? (
                          <a
                            href={item.href}
                            className="text-[15px] font-medium text-[#0e1c33] hover:underline"
                          >
                            {item.value}
                          </a>
                        ) : (
                          <p className="text-[15px] font-medium text-[#0e1c33]">
                            {item.value}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#dae3ee]">
              <img
                src="/images/prescription-drugs.jpg"
                alt="Medivanta pharmacy team member"
                loading="lazy"
                className="h-[240px] w-full object-cover"
              />
            </div>
          </Reveal>

          {/* Right Form */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </section>
    </>
  );
}
