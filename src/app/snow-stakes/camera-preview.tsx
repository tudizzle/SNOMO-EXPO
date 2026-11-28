"use client";

import { useEffect, useRef, useState } from "react";
import type { SnowStakeCamera } from "@/data/snow-stake-cameras";
import styles from "./snow-stakes.module.css";

export function CameraPreview({ camera, refresh }: { camera: SnowStakeCamera; refresh: number }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [failedAt, setFailedAt] = useState<number | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { rootMargin: "120px" },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const updateVisibility = () => setIsPageVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  const preview = camera.preview;
  const imageFailed = preview.kind === "image" && failedAt === refresh;
  const unavailable = preview.kind === "unavailable";

  return (
    <div className={styles.preview} ref={frameRef}>
      {isVisible && isPageVisible && !imageFailed && !unavailable ? (
        preview.kind === "image" ? (
          <a href={camera.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${camera.resort} ${camera.name} on the resort website (new tab)`}>
            {/* Remote camera frames must bypass Next image optimization and its cache. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${preview.src}${preview.src.includes("?") ? "&" : "?"}t=${refresh}`}
              alt={`${camera.resort}: ${camera.name}. Check the camera timestamp for capture time.`}
              width={640}
              height={360}
              onError={() => setFailedAt(refresh)}
            />
          </a>
        ) : (
          <iframe
            key={refresh}
            src={preview.src}
            title={`${camera.resort}: ${camera.name}`}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        )
      ) : (
        <div className={styles.previewPlaceholder}>
          <svg viewBox="0 0 48 32" width="48" height="32" fill="none" aria-hidden="true">
            <path d="m2 29 14-23 10 15 6-10 14 18H2Z" stroke="currentColor" strokeWidth="1.5" />
            <path d="m11 14 5 3 4-4" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <p>{imageFailed || unavailable ? "Preview unavailable" : "Resort camera"}</p>
          {imageFailed || unavailable ? <span>Use the resort camera link below.</span> : null}
        </div>
      )}
    </div>
  );
}
