
"use client";

export default function BlogCarouselControls() {
  function scrollCarousel(direction: "left" | "right") {
    const carousel = document.getElementById(
      "homepage-blog-carousel"
    );

    if (!carousel) return;

    carousel.scrollBy({
      left:
        direction === "left"
          ? -carousel.clientWidth * 0.75
          : carousel.clientWidth * 0.75,
      behavior: "smooth",
    });
  }

  return (
    <div className="hidden gap-2 sm:flex">
      <button
        type="button"
        onClick={() => scrollCarousel("left")}
        aria-label="Previous articles"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-navy text-navy transition-all duration-300 hover:-translate-y-0.5 hover:border-red hover:bg-red hover:text-white"
      >
        ←
      </button>

      <button
        type="button"
        onClick={() => scrollCarousel("right")}
        aria-label="Next articles"
        className="flex h-11 w-11 items-center justify-center rounded-full border border-navy text-navy transition-all duration-300 hover:-translate-y-0.5 hover:border-red hover:bg-red hover:text-white"
      >
        →
      </button>
    </div>
  );
}
