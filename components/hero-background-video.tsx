"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { resolveStorageAssetUrl } from "@/lib/storage-asset-url";

type HeroBackgroundVideoProps = {
  className?: string;
  src: string;
  poster?: string;
};

export function HeroBackgroundVideo({ className, src, poster }: HeroBackgroundVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const resolvedSrc = resolveStorageAssetUrl(src);

  useEffect(() => {
    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.playbackRate = 0.72;

    const handleReady = () => {
      setIsVideoReady(true);
    };

    // Optimization for slow networks (e.g. China): 
    // If video takes too long to load, we stick with the poster to prevent a blank screen.
    const loadTimeout = setTimeout(() => {
      if (!isVideoReady && video.readyState < 3) {
        console.warn("Video load timed out. Continuing with poster.");
        // We stop listening to ready events to keep the poster visible.
        video.removeEventListener("loadeddata", handleReady);
        video.removeEventListener("canplay", handleReady);
      }
    }, 5000);

    if (video.readyState >= 3) { 
      requestAnimationFrame(() => {
        setIsVideoReady(true);
        clearTimeout(loadTimeout);
      });
    } else {
      video.addEventListener("loadeddata", handleReady, { once: true });
      video.addEventListener("canplay", handleReady, { once: true });
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause(); // Pause when out of view to save CPU/Battery
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(video);

    return () => {
      clearTimeout(loadTimeout);
      observer.disconnect();
      video.removeEventListener("loadeddata", handleReady);
      video.removeEventListener("canplay", handleReady);
    };
  }, [resolvedSrc, isVideoReady]);

  return (
    <>
      {poster ? (
        <Image
          src={poster}
          alt=""
          aria-hidden="true"
          fill
          sizes="100vw"
          className={`${className ?? ""} absolute inset-0 transition-opacity duration-1000 ${
            isVideoReady ? "opacity-0" : "opacity-100"
          }`}
        />
      ) : null}
      <video
        ref={videoRef}
        autoPlay
        className={`${className ?? ""} transition-opacity duration-1000 ${
          isVideoReady ? "opacity-100" : "opacity-0"
        }`}
        loop
        muted
        playsInline
        preload="metadata"
      >
        <source src={resolvedSrc} type="video/mp4" />
      </video>
    </>
  );
}
