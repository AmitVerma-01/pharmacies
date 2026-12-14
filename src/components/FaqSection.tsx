"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FaqItem } from "@/data/medivanta";
import { PillButton } from "@/components/PillButton";
import { Reveal } from "@/components/MotionProvider";

interface FaqSectionProps {
  title?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  items: FaqItem[];
}

export function FaqSection({
  title = "Questions we hear often.",
  description = "Can’t find your answer here? Call your nearest store and our team will be glad to help.",
  ctaLabel = "Contact Us",
  ctaHref = "/contact",
  items,
}: FaqSectionProps) {
  const [openItems, setOpenItems] = useState<string[]>([]);

  return (
    <section className="py-20 sm:py-24 bg-white">
      <div className="mx-auto max-w-[1380px] px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Sticky Column */}
          <Reveal className="lg:col-span-4 lg:sticky lg:top-28">
            <h2 className="font-serif text-[38px] sm:text-[46px] lg:text-[56px] leading-[1.05] tracking-[-0.02em] text-[#0e1c33]">
              {title}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-[#5a6a80]">
              {description}
            </p>
            <div className="mt-7">
              <PillButton href={ctaHref} variant="outline">
                {ctaLabel}
              </PillButton>
            </div>
          </Reveal>

          {/* Right Accordion Stack */}
          <Reveal delay={0.1} className="lg:col-span-8">
            <Accordion
              multiple={false}
              value={openItems}
              onValueChange={(val) => setOpenItems(val as string[])}
              className="space-y-4"
            >
              {items.map((item) => {
                const isOpen = openItems.includes(item.id);
                return (
                  <AccordionItem
                    key={item.id}
                    value={item.id}
                    className="rounded-2xl border border-[#dae3ee] bg-white px-6 py-2 transition-colors data-open:border-[#0b1f3f]/30"
                  >
                    <AccordionTrigger className="flex w-full items-center justify-between gap-4 py-4 text-left hover:no-underline [&_[data-slot=accordion-trigger-icon]]:hidden">
                      <span className="font-serif text-[22px] sm:text-[26px] leading-[1.15] tracking-[-0.01em] text-[#0e1c33]">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0b1f3f] text-white transition-transform duration-200"
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-5 pt-1 text-[15px] leading-[1.6] text-[#5a6a80]">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
