"use client";

import { useEffect, useState } from "react";

type TestimonialVideoProps = {
  src: string;
  title: string;
};

export default function TestimonialVideo({ src, title }: TestimonialVideoProps) {
  const [poster, setPoster] = useState<string>();
  const [posterFailed, setPosterFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const sourceVideo = document.createElement("video");
    sourceVideo.crossOrigin = "anonymous";
    sourceVideo.muted = true;
    sourceVideo.preload = "metadata";
    sourceVideo.playsInline = true;

    const captureFrame = () => {
      if (!active || !sourceVideo.videoWidth || !sourceVideo.videoHeight) return;

      try {
        const canvas = document.createElement("canvas");
        canvas.width = sourceVideo.videoWidth;
        canvas.height = sourceVideo.videoHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas is unavailable");

        context.drawImage(sourceVideo, 0, 0, canvas.width, canvas.height);
        const image = canvas.toDataURL("image/jpeg", 0.82);
        if (active) setPoster(image);
      } catch {
        if (active) setPosterFailed(true);
      }
    };

    const seekToThumbnail = () => {
      const duration = Number.isFinite(sourceVideo.duration)
        ? sourceVideo.duration
        : 0;
      const frameTime = duration > 0.5 ? Math.min(0.5, duration / 4) : 0;
      if (frameTime === 0) captureFrame();
      else {
        sourceVideo.currentTime = frameTime;
      }
    };

    sourceVideo.addEventListener("loadedmetadata", seekToThumbnail);
    sourceVideo.addEventListener("seeked", captureFrame);
    sourceVideo.addEventListener("error", () => {
      if (active) setPosterFailed(true);
    });
    sourceVideo.src = src;
    sourceVideo.load();

    return () => {
      active = false;
      sourceVideo.pause();
      sourceVideo.removeAttribute("src");
      sourceVideo.load();
    };
  }, [src]);

  return (
    <div className="overflow-hidden rounded-2xl bg-slate-100">
      <div className="relative">
        <video
          controls
          playsInline
          preload={posterFailed ? "auto" : "metadata"}
          poster={poster}
          className="block h-auto max-h-[560px] w-full bg-black"
          aria-label={title}
        >
          <source src={src} type="video/mp4" />
          Your browser does not support video playback.
        </video>
        {!poster && !posterFailed && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-xs font-medium text-white">
            Preparing video preview…
          </span>
        )}
      </div>
      <h2 className="px-4 py-3 text-sm font-semibold text-[#0d3b66]">
        {title}
      </h2>
    </div>
  );
}
