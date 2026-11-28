"use client";

import { useEffect, useRef, useState } from "react";
import { snowStakeCameras, type SnowStakeCamera } from "@/data/snow-stake-cameras";
import styles from "./snow-stakes.module.css";

function CameraPreview({ camera, refresh }: { camera: SnowStakeCamera; refresh: number }) {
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

function CameraCard({ camera, imageRefresh, playerRefresh }: {
  camera: SnowStakeCamera;
  imageRefresh: number;
  playerRefresh: number;
}) {
  return (
    <article className={styles.card} aria-labelledby={`${camera.id}-title`}>
      <CameraPreview camera={camera} refresh={camera.preview.kind === "image" ? imageRefresh : playerRefresh} />
      <div className={styles.cardContent}>
        <p className={styles.region}>{camera.region}</p>
        <h2 id={`${camera.id}-title`}>{camera.resort}</h2>
        <p className={styles.cameraName}>{camera.name}</p>
        <p className={styles.mode}>{camera.previewLabel}</p>
        {camera.note ? <p className={styles.cameraNote}>{camera.note}</p> : null}
        <a className={styles.sourceLink} href={camera.sourceUrl} target="_blank" rel="noopener noreferrer">
          Resort camera <span aria-hidden="true">↗</span>
          <span className={styles.srOnly}> for {camera.resort} {camera.name} (new tab)</span>
        </a>
      </div>
    </article>
  );
}

export function SnowStakeGrid() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("All regions");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [imageRefresh, setImageRefresh] = useState(0);
  const [playerRefresh, setPlayerRefresh] = useState(0);
  const regions = [...new Set(snowStakeCameras.map((camera) => camera.region))].sort();

  useEffect(() => {
    // Initialize after hydration so the server and first client render agree.
    setImageRefresh(Date.now());
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const refreshImages = () => {
      if (document.visibilityState === "visible") setImageRefresh(Date.now());
    };
    const interval = window.setInterval(refreshImages, 60_000);
    document.addEventListener("visibilitychange", refreshImages);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshImages);
    };
  }, [autoRefresh]);

  const normalizedQuery = query.trim().toLowerCase();
  const cameras = snowStakeCameras.filter((camera) =>
    (region === "All regions" || camera.region === region) &&
    `${camera.resort} ${camera.name} ${camera.region}`.toLowerCase().includes(normalizedQuery),
  );

  return (
    <section aria-label="Colorado snow-stake cameras">
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <label className={styles.search}>
            <span>Find a resort</span>
            <input type="search" placeholder="Search cameras…" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <label className={styles.regionFilter}>
            <span>Region</span>
            <select value={region} onChange={(event) => setRegion(event.target.value)}>
              <option>All regions</option>
              {regions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <div className={styles.refreshControls}>
          <label><input type="checkbox" checked={autoRefresh} onChange={(event) => setAutoRefresh(event.target.checked)} />Auto-refresh images</label>
          <button type="button" onClick={() => {
            setImageRefresh(Date.now());
            setPlayerRefresh((value) => value + 1);
          }}>Refresh cameras <span aria-hidden="true">↻</span></button>
        </div>
      </div>
      <div className={styles.gridHeading}>
        <p role="status">{cameras.length} {cameras.length === 1 ? "camera" : "cameras"}{region !== "All regions" ? ` · ${region}` : " · Colorado"}</p>
        <p>Official resort feeds</p>
      </div>
      {cameras.length ? (
        <div className={styles.grid}>
          {cameras.map((camera) => <CameraCard key={camera.id} camera={camera} imageRefresh={imageRefresh} playerRefresh={playerRefresh} />)}
        </div>
      ) : (
        <div className={styles.empty}>
          <h2>No cameras match your search</h2>
          <button type="button" onClick={() => { setQuery(""); setRegion("All regions"); }}>Show all cameras</button>
        </div>
      )}
    </section>
  );
}
