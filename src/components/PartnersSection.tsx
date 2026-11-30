"use client";

import ScrollReveal from "./ScrollReveal";
import EditableText from "@/components/EditableText";
import EditableImage from "@/components/EditableImage";

const partnerLogos = Array.from({ length: 12 }, (_, i) => `/images/partners/partner-${String(i + 1).padStart(2, "0")}.jpg`);

export default function PartnersSection() {
  return (
    <ScrollReveal>
      <section className="w-full bg-white pt-0 pb-0 mt-10 md:mt-14 lg:mt-16">
        <div className="max-w-7xl mx-auto px-5 md:px-8 lg:px-16">
          {/* Title */}
          <div className="mb-6 md:mb-8 lg:mb-10">
            <ScrollReveal variant="scale" delay={120} duration={700}>
              <h2
                className="font-druk text-black font-black uppercase leading-[1.15]"
                style={{ fontSize: "clamp(2.5rem, 8vw, 5.625rem)" }}
              >
                <EditableText id="home_partners_heading" fallback="ĐỐI TÁC" label="Partners Heading" />
              </h2>
            </ScrollReveal>
          </div>

          {/* Gray rounded box containing logos */}
          <div className="w-full bg-[#f7f7f7] rounded-xl md:rounded-2xl px-6 md:px-10 lg:px-16 py-8 md:py-12 lg:py-14">
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4 md:gap-6 lg:gap-8 items-center">
              {partnerLogos.map((logo, i) => (
                <div key={i} className="flex items-center justify-center h-14 md:h-24">
                  <EditableImage
                    id={`home_partner_logo_${i}`}
                    fallback={logo}
                    alt={`Partner ${i + 1}`}
                    className="w-full h-full object-contain"
                    fit="contain"
                    wrapperClassName="flex items-center justify-center w-full h-full"
                    label={`Partner Logo ${i + 1}`}
                  />
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>
    </ScrollReveal>
  );
}
