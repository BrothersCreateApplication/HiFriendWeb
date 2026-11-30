import ScrollReveal from "./ScrollReveal";

const pillars = [
  {
    title: "ESPORTS",
    subtitle: "ELITE COMPETITION",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2070&auto=format&fit=crop",
  },
  {
    title: "ENTERTAINMENT",
    subtitle: "ORIGINAL CONTENT",
    image:
      "https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=2070&auto=format&fit=crop",
  },
  {
    title: "APPAREL",
    subtitle: "STREETWEAR CULTURE",
    image:
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=2070&auto=format&fit=crop",
  },
];

export default function PillarGrid() {
  return (
    <ScrollReveal>
      <section className="w-full bg-primary-bg py-16 md:py-20 lg:py-24">
        <div className="px-5 md:px-8 lg:px-16 mb-8 md:mb-12">
          <h2 className="font-heading text-3xl md:text-4xl lg:text-6xl font-bold text-white tracking-[0.05em]">
            THE PILLARS
          </h2>
          <p className="text-muted-text text-xs md:text-sm tracking-[0.15em] mt-1 md:mt-2">
            THREE WORLDS, ONE BRAND
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-0">
          {pillars.map((pillar) => (
            <a
              key={pillar.title}
              href="#"
              className="group relative h-[300px] sm:h-[400px] md:h-[450px] lg:h-[500px] overflow-hidden cursor-pointer"
            >
              <div
                className="absolute inset-0 bg-cover bg-center transition-all duration-700 group-hover:scale-105"
                style={{ backgroundImage: `url(${pillar.image})` }}
              />
              <div className="absolute inset-0 bg-black/50 transition-opacity duration-500 group-hover:bg-black/20" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8 lg:p-12 transition-all duration-500 group-hover:pb-10 md:group-hover:pb-16">
                <h3 className="font-heading text-2xl md:text-3xl lg:text-5xl font-bold text-white tracking-[0.08em]">
                  {pillar.title}
                </h3>
                <p className="text-xs md:text-sm tracking-[0.2em] text-muted-light mt-1 md:mt-2">
                  {pillar.subtitle}
                </p>
                <div className="mt-4 md:mt-6 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                  <span className="inline-flex items-center gap-2 text-xs md:text-sm tracking-[0.2em] text-white border-b border-white pb-1">
                    LEARN MORE
                    <span className="text-base md:text-lg">&rarr;</span>
                  </span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </section>
    </ScrollReveal>
  );
}
