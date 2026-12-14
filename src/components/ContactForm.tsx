"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { PillButton } from "@/components/PillButton";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [formState, setFormState] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-3xl border border-[#dae3ee] bg-[#f3f7fb] p-8 sm:p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0b1f3f] text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="mt-5 font-serif text-[30px] text-[#0e1c33]">
          Message received.
        </h3>
        <p className="mx-auto mt-2 max-w-md text-[15px] leading-[1.6] text-[#5a6a80]">
          Thank you for contacting Medivanta Pharmacy. A member of our team will
          review your inquiry and follow up shortly.
        </p>
        <div className="mt-6">
          <PillButton
            type="button"
            variant="outline"
            onClick={() => {
              setSubmitted(false);
              setFormState({
                fullName: "",
                email: "",
                phone: "",
                subject: "",
                message: "",
              });
            }}
          >
            Send Another Message
          </PillButton>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-[#dae3ee] bg-white p-7 sm:p-10 space-y-5"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <Label htmlFor="fullName" className="text-[14px] text-[#0e1c33]">
            Full Name *
          </Label>
          <Input
            id="fullName"
            required
            placeholder="Alex Morgan"
            value={formState.fullName}
            onChange={(e) =>
              setFormState({ ...formState, fullName: e.target.value })
            }
            className="h-11 rounded-xl border-[#dae3ee] bg-[#f3f7fb]/60 focus-visible:ring-[#0b1f3f]"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email" className="text-[14px] text-[#0e1c33]">
            Email Address *
          </Label>
          <Input
            id="email"
            type="email"
            required
            placeholder="alex@example.com"
            value={formState.email}
            onChange={(e) =>
              setFormState({ ...formState, email: e.target.value })
            }
            className="h-11 rounded-xl border-[#dae3ee] bg-[#f3f7fb]/60 focus-visible:ring-[#0b1f3f]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-[14px] text-[#0e1c33]">
            Phone Number (optional)
          </Label>
          <Input
            id="phone"
            type="tel"
            placeholder="+1 (512) 555-0100"
            value={formState.phone}
            onChange={(e) =>
              setFormState({ ...formState, phone: e.target.value })
            }
            className="h-11 rounded-xl border-[#dae3ee] bg-[#f3f7fb]/60 focus-visible:ring-[#0b1f3f]"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject" className="text-[14px] text-[#0e1c33]">
            Subject *
          </Label>
          <Input
            id="subject"
            required
            placeholder="Product availability check"
            value={formState.subject}
            onChange={(e) =>
              setFormState({ ...formState, subject: e.target.value })
            }
            className="h-11 rounded-xl border-[#dae3ee] bg-[#f3f7fb]/60 focus-visible:ring-[#0b1f3f]"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="message" className="text-[14px] text-[#0e1c33]">
          Message *
        </Label>
        <Textarea
          id="message"
          required
          rows={5}
          placeholder="How can our pharmacy team help? (Please do not include sensitive prescription records here.)"
          value={formState.message}
          onChange={(e) =>
            setFormState({ ...formState, message: e.target.value })
          }
          className="rounded-xl border-[#dae3ee] bg-[#f3f7fb]/60 focus-visible:ring-[#0b1f3f]"
        />
      </div>

      <div className="pt-2">
        <PillButton type="submit" variant="navy">
          Send Message
        </PillButton>
      </div>
    </form>
  );
}
