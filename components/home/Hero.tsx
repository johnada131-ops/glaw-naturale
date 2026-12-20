"use client";

import { useEffect, useState } from "react";

const heroImages = [
  "/images/hero-1.jpg",
  "/images/hero-2.jpg",
  "/images/hero-3.jpg",
  "/images/hero-4.jpg",
  "/images/hero-5.jpg",
  "/images/hero-6.jpg",
  "/images/hero-7.jpg",
  "/images/hero-8.jpg",
  "/images/hero-9.jpg",
];

function ChristmasSleigh() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();
    setActive((month === 11 && day >= 1) || (month === 0 && day <= 6));
  }, []);

  if (!active) return null;

  return (
    <div className="hero-christmas-flight" aria-hidden="true">
      <svg className="hero-santa-sleigh" viewBox="0 0 190 92" fill="none">
        <path d="M13 64c22 7 48 8 69 2l18-10 20 4 18 13c-27 13-73 15-112 4-8-2-13-6-13-13Z" fill="#C62828" stroke="#fff" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M18 78c36 12 90 11 127-2 8-3 14-8 17-14" stroke="#F4C76A" strokeWidth="5" strokeLinecap="round"/>
        <path d="M38 56c2-17 16-28 33-28 11 0 20 5 25 14l-9 19H46Z" fill="#C62828" stroke="#fff" strokeWidth="3"/>
        <circle cx="66" cy="23" r="15" fill="#F1B98E"/>
        <path d="M51 21c1-16 28-24 39-5l-4 7c-10-5-23-5-35 0Z" fill="#D92332"/>
        <path d="M54 10c9-12 27-11 35 0l-4 5H55Z" fill="#fff"/>
        <circle cx="84" cy="7" r="6" fill="#fff"/>
        <path d="M56 25c7 6 17 7 24 0" stroke="#fff" strokeWidth="6" strokeLinecap="round"/>
        <path d="M50 44 37 55M91 42l13 11" stroke="#F1B98E" strokeWidth="7" strokeLinecap="round"/>
        <path d="M119 42h24l7 19h-28Z" fill="#1F5F9F" stroke="#fff" strokeWidth="2"/>
        <path d="M124 42c0-9 15-9 15 0" stroke="#F4C76A" strokeWidth="4"/>
        <path d="M149 43h20v18h-20Z" fill="#C62828" stroke="#fff" strokeWidth="2"/>
        <path d="M159 43v18m-10-9h20" stroke="#F4C76A" strokeWidth="3"/>
        <path d="M8 62c-5 8-2 18 8 22" stroke="#F4C76A" strokeWidth="3" strokeLinecap="round"/>
      </svg>
      <svg className="hero-logo-santa-hat" viewBox="0 0 76 54" fill="none">
        <path d="M8 39C15 17 31 5 57 5c-5 13-5 23 5 34H8Z" fill="#C62828" stroke="#fff" strokeWidth="3" strokeLinejoin="round"/>
        <path d="M7 39h57c5 0 8 3 8 7s-3 6-8 6H12c-7 0-10-4-5-13Z" fill="#fff"/>
        <circle cx="61" cy="7" r="7" fill="#fff"/>
      </svg>
    </div>
  );
}

export default function Hero() {
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((previous) => (previous + 1) % heroImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="relative min-h-[85vh] overflow-hidden sm:min-h-[90vh]">
      {heroImages.map((image, index) => (
        <img
          key={image}
          src={image}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ease-in-out ${
            index === currentImage ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      <div className="absolute inset-0 bg-black/40" />

      <div className="relative z-10 flex min-h-[85vh] items-center justify-center px-5 text-center sm:min-h-[90vh] sm:px-10">
        <div className="w-full max-w-4xl">
          <div className="hero-brand-lockup relative inline-block">
            <h1 className="font-[var(--font-montserrat)] text-5xl font-extrabold leading-none tracking-tight text-white sm:text-6xl md:text-7xl lg:text-8xl">
              <span className="hero-brand-glaw">GLAW</span>{" "}
              <span className="hero-brand-naturale">Naturale</span>
            </h1>
            <ChristmasSleigh />
          </div>

          <h2 className="mt-5 font-[var(--font-montserrat)] text-2xl font-bold leading-tight text-white sm:text-3xl md:text-4xl lg:text-5xl">
            A Drink For Your Health.
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-white/90 sm:text-base sm:leading-7 lg:text-lg">
            Where health meets convenience, and nature meets your glass.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3 sm:mt-8 sm:gap-4">
            <a
              href="#products"
              className="rounded-full bg-navy px-5 py-3 text-xs font-semibold !text-white transition-all duration-300 ease-in-out hover:-translate-y-1 hover:bg-red hover:shadow-lg sm:px-6 sm:py-3 sm:text-sm"
            >
              Explore Our Drinks
            </a>

            <a
              href="#about"
              className="rounded-full border border-white px-5 py-3 text-xs font-semibold !text-white transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-red hover:bg-red hover:shadow-lg sm:px-6 sm:py-3 sm:text-sm"
            >
              Discover GLAW
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
