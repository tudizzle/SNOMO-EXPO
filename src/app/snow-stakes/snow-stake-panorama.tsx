"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { snowStakeCameras } from "@/data/snow-stake-cameras";
import { snowStakeLocations } from "@/data/snow-stake-locations";
import { CameraPreview } from "./camera-preview";
import { MountainSilhouette } from "./mountain-silhouette";
import styles from "./snow-stakes.module.css";

// Latitude determines the order only. Even spacing keeps the skyline readable.
export const southToNorthResorts = [...new Set(snowStakeCameras.map((camera) => camera.resort))]
  .sort((a, b) => snowStakeLocations[a].latitude - snowStakeLocations[b].latitude || a.localeCompare(b))
  .map((name) => ({ name, cameras: snowStakeCameras.filter((camera) => camera.resort === name) }));

function Snowflake() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((angle) => <path key={angle} d="M12 12V2m0 5-3-3m3 3 3-3" transform={`rotate(${angle} 12 12)`} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function SnowStakePanorama() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [imageRefresh, setImageRefresh] = useState(0);
  const [playerRefresh, setPlayerRefresh] = useState(0);
  const explorerRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const skipFocus = useRef(false);
  const hoverPausedUntil = useRef(0);
  const resortRefs = useRef(new Map<string, HTMLButtonElement>());
  const activeCamera = snowStakeCameras.find((camera) => camera.id === activeId);
  const activeResort = southToNorthResorts.find((resort) => resort.name === activeCamera?.resort);

  useEffect(() => {
    setImageRefresh(Date.now());
    const refreshImage = () => {
      if (document.visibilityState === "visible") setImageRefresh(Date.now());
    };
    const interval = window.setInterval(refreshImage, 60_000);
    document.addEventListener("visibilitychange", refreshImage);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", refreshImage);
    };
  }, []);

  function selectResort(name: string, reveal = false, fromKeyboard = false) {
    const resort = southToNorthResorts.find((item) => item.name === name);
    if (!resort) return;
    if (reveal) hoverPausedUntil.current = Date.now() + 1200;
    if (activeCamera?.resort !== name) setActiveId(resort.cameras[0].id);
    if (reveal) window.requestAnimationFrame(() => {
      const compactLayout = window.matchMedia("(max-width: 760px)").matches;
      if (fromKeyboard) closeRef.current?.focus({ preventScroll: compactLayout });
      if (compactLayout) {
        // Keep the skyline and its preview together below the fixed site header.
        explorerRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
      } else if (!fromKeyboard) {
        panelRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
      }
    });
  }

  function closePreview() {
    if (activeResort) {
      skipFocus.current = true;
      resortRefs.current.get(activeResort.name)?.focus();
      skipFocus.current = false;
    }
    setActiveId(null);
  }

  function scrollRange(direction: number) {
    hoverPausedUntil.current = Date.now() + 1200;
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollBy({ left: direction * scroller.clientWidth * .8, behavior: scrollBehavior() });
  }

  return (
    <section ref={explorerRef} className={styles.explorer} aria-label="Snow cameras from south to north" onKeyDown={(event) => {
      if (event.key === "Escape" && activeCamera) { event.preventDefault(); closePreview(); }
    }}>
      <div className={styles.explorerHeading}>
        <div><p className={styles.eyebrow}>Looking west at the Rockies</p><p className={styles.direction}>South <span aria-hidden="true">→</span> North</p></div>
        <label className={styles.resortSelect}>
          <span className={styles.srOnly}>Choose a resort</span>
          <select value={activeResort?.name ?? ""} onChange={(event) => {
            const name = event.target.value;
            if (!name) { setActiveId(null); return; }
            const button = resortRefs.current.get(name);
            if (button && scrollerRef.current) {
              scrollerRef.current.scrollTo({ left: button.offsetLeft - scrollerRef.current.clientWidth / 2 + button.offsetWidth / 2, behavior: scrollBehavior() });
            }
            selectResort(name, true);
          }}>
            <option value="">Choose a resort…</option>
            {southToNorthResorts.map((resort) => <option key={resort.name} value={resort.name}>{resort.name}</option>)}
          </select>
        </label>
      </div>

      <div className={styles.rangeFrame}>
        <div ref={scrollerRef} className={styles.rangeScroller} tabIndex={0} aria-label="Mountain skyline, resorts ordered south to north" aria-describedby="range-help">
          <div className={styles.rangeCanvas} style={{ "--resort-count": southToNorthResorts.length } as CSSProperties}>
            <div className={styles.mountainBackdrop} aria-hidden="true">
              {Array.from({ length: Math.ceil(southToNorthResorts.length * 148 / 800) }, (_, index) => <MountainSilhouette key={index} className={styles.mountainStencil} />)}
            </div>
            <ol className={styles.resortStops}>
              {southToNorthResorts.map((resort, index) => (
                <li key={resort.name} className={styles.resortStop} style={{ "--stop-top": `${[116, 88, 128, 102][index % 4]}px` } as CSSProperties}>
                  <button type="button" className={styles.resortButton}
                    ref={(element) => { if (element) resortRefs.current.set(resort.name, element); else resortRefs.current.delete(resort.name); }}
                    aria-label={`${resort.name} — ${resort.cameras.length} ${resort.cameras.length === 1 ? "camera" : "cameras"}`}
                    aria-expanded={activeResort?.name === resort.name} aria-controls={activeCamera ? "camera-preview-panel" : undefined}
                    onPointerEnter={(event) => { if (event.pointerType === "mouse" && Date.now() >= hoverPausedUntil.current) selectResort(resort.name); }}
                    onFocus={() => { if (!skipFocus.current) selectResort(resort.name); }}
                    onClick={(event) => selectResort(resort.name, true, event.detail === 0)}>
                    <span className={styles.snowflake}><Snowflake /></span>
                    <span className={styles.resortName}>{resort.name}</span>
                    {resort.cameras.length > 1 ? <span className={styles.viewCount}>{resort.cameras.length} views</span> : null}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <div className={styles.rangeNavigation}>
          <p id="range-help"><span className={styles.swipeHint}>Swipe</span><span className={styles.scrollHint}>Scroll</span> across the range to explore</p>
          <div><button type="button" onClick={() => scrollRange(-1)} aria-label="Explore farther south"><span aria-hidden="true">←</span> South</button><button type="button" onClick={() => scrollRange(1)} aria-label="Explore farther north">North <span aria-hidden="true">→</span></button></div>
        </div>
      </div>

      {activeCamera && activeResort ? (
        <section id="camera-preview-panel" ref={panelRef} className={styles.previewPanel} aria-label="Camera preview">
          <header className={styles.previewHeading}>
            <div><p className={styles.eyebrow}>{activeCamera.region}</p><h2>{activeCamera.resort}</h2></div>
            <button ref={closeRef} type="button" className={styles.iconButton} aria-label="Close camera preview" onClick={closePreview}>×</button>
          </header>
          <div className={styles.previewBody}>
            <CameraPreview key={activeCamera.id} camera={activeCamera} refresh={activeCamera.preview.kind === "image" ? imageRefresh : playerRefresh} />
            <div className={styles.previewDetails}>
              {activeResort.cameras.length > 1 ? (
                <label className={styles.viewSelect}><span>Camera view</span><select value={activeCamera.id} onChange={(event) => setActiveId(event.target.value)}>{activeResort.cameras.map((camera) => <option key={camera.id} value={camera.id}>{camera.name}</option>)}</select></label>
              ) : <h3>{activeCamera.name}</h3>}
              <p className={styles.mode}>{activeCamera.previewLabel}</p>
              {activeCamera.note ? <p className={styles.cameraNote}>{activeCamera.note}</p> : null}
              <a className={styles.sourceLink} href={activeCamera.sourceUrl} target="_blank" rel="noopener noreferrer">Open resort camera <span aria-hidden="true">↗</span><span className={styles.srOnly}> for {activeCamera.resort} {activeCamera.name} (new tab)</span></a>
              <button type="button" className={styles.refreshButton} onClick={() => { setImageRefresh(Date.now()); setPlayerRefresh((value) => value + 1); }}>Refresh preview <span aria-hidden="true">↻</span></button>
            </div>
          </div>
        </section>
      ) : <p className={styles.choosePrompt}>Choose a snowflake to see the snow.</p>}
      <p className={styles.skylineNote}>Stylized mountain skyline · Resorts ordered south to north, evenly spaced.</p>
    </section>
  );
}
