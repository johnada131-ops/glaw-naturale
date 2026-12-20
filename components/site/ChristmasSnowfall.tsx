"use client";

import { useEffect, useState } from "react";

const snowflakes = Array.from({ length: 42 }, (_, index) => ({
  id: index,
  left: (index * 37.7) % 100,
  size: 3 + ((index * 13) % 5),
  duration: 9 + ((index * 17) % 13),
  delay: -((index * 11) % 22),
  drift: ((index * 19) % 81) - 40,
  opacity: 0.35 + ((index * 7) % 55) / 100,
}));

function isChristmasSeason(date: Date) {
  const month = date.getMonth();
  const day = date.getDate();

  return (month === 11 && day >= 1) || (month === 0 && day <= 6);
}

export default function ChristmasSnowfall() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(isChristmasSeason(new Date()));
  }, []);

  if (!active) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="christmas-snowfall pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      >
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            className="christmas-snowflake"
            style={{
              left: `${flake.left}%`,
              width: `${flake.size}px`,
              height: `${flake.size}px`,
              opacity: flake.opacity,
              animationDuration: `${flake.duration}s`,
              animationDelay: `${flake.delay}s`,
              ["--snow-drift" as string]: `${flake.drift}px`,
            }}
          />
        ))}
      </div>

      <div
        aria-hidden="true"
        className="christmas-decorations pointer-events-none fixed inset-0 z-[61] overflow-hidden"
      >
        <div className="christmas-santa-flight">
          <span aria-hidden="true">🎅🛷</span>
        </div>

        <div className="christmas-snowman" aria-hidden="true">
          <span className="snowman-hat" />
          <span className="snowman-head">
            <i className="snowman-eye snowman-eye-left" />
            <i className="snowman-eye snowman-eye-right" />
            <i className="snowman-nose" />
            <i className="snowman-smile" />
          </span>
          <span className="snowman-scarf" />
          <span className="snowman-body">
            <i />
            <i />
            <i />
          </span>
        </div>

        <span className="christmas-candy-cane" />
      </div>
    </>
  );
}
