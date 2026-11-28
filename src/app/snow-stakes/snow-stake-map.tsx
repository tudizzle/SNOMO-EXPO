"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { snowStakeCameras } from "@/data/snow-stake-cameras";
import { COLORADO_MAP_HEIGHT, COLORADO_MAP_WIDTH, COLORADO_MAP_SOURCE, coloradoCountyPaths, coloradoStatePath, projectColoradoCoordinates } from "@/data/colorado-geography";
import { layoutCameraMarkers } from "@/lib/snow-stake-map";
import { CameraPreview } from "./camera-preview";
import styles from "./snow-stakes.module.css";

const cities = [
  { name: "Denver", longitude: -104.99, latitude: 39.739 },
  { name: "Fort Collins", longitude: -105.084, latitude: 40.585 },
  { name: "Grand Junction", longitude: -108.55, latitude: 39.064 },
  { name: "Colorado Springs", longitude: -104.821, latitude: 38.833 },
  { name: "Durango", longitude: -107.88, latitude: 37.275 },
];

function Snowflake() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path key={angle} d="M12 12V2m0 5-3-3m3 3 3-3" transform={`rotate(${angle} 12 12)`} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

export function SnowStakeMap() {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("All regions");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [imageRefresh, setImageRefresh] = useState(0);
  const [playerRefresh, setPlayerRefresh] = useState(0);
  const [size, setSize] = useState({ width: 1000, height: 760 });
  const canvasRef = useRef<HTMLDivElement>(null);
  const previewPanelRef = useRef<HTMLElement>(null);
  const closePreviewRef = useRef<HTMLButtonElement>(null);
  const skipFocus = useRef(false);
  const markerRefs = useRef(new Map<string, HTMLButtonElement>());
  const regions = [...new Set(snowStakeCameras.map((camera) => camera.region))].sort();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const measure = () => {
      setSize({ width: canvas.clientWidth, height: canvas.clientHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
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

  const markers = useMemo(() => layoutCameraMarkers(snowStakeCameras, size.width, size.height), [size]);
  const normalizedQuery = query.trim().toLowerCase();
  const visibleMarkers = markers.filter(({ camera }) =>
    (region === "All regions" || camera.region === region) &&
    `${camera.resort} ${camera.name} ${camera.region}`.toLowerCase().includes(normalizedQuery),
  );
  const activeCamera = visibleMarkers.find(({ camera }) => camera.id === activeId)?.camera;

  function openCamera(id: string) {
    setActiveId(id);
  }

  function dismissCamera(returnFocus = false) {
    if (returnFocus && activeId) {
      skipFocus.current = true;
      markerRefs.current.get(activeId)?.focus();
      // A focused marker emits no new focus event when already focused.
      skipFocus.current = false;
    }
    setActiveId(null);
  }

  return (
    <section aria-label="Colorado snow-stake camera map" onKeyDown={(event) => {
      if (event.key === "Escape") { event.preventDefault(); dismissCamera(true); }
    }}>
      <div className={styles.toolbar}>
        <div className={styles.filters}>
          <label className={styles.search}>
            <span>Find a resort</span>
            <input type="search" placeholder="Search cameras…" value={query} onChange={(event) => { setQuery(event.target.value); dismissCamera(); }} />
          </label>
          <label className={styles.regionFilter}>
            <span>Region</span>
            <select value={region} onChange={(event) => { setRegion(event.target.value); dismissCamera(); }}>
              <option>All regions</option>
              {regions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
        </div>
        <div className={styles.refreshControls}>
          <label><input type="checkbox" checked={autoRefresh} onChange={(event) => setAutoRefresh(event.target.checked)} />Auto-refresh images</label>
          <button type="button" onClick={() => { setImageRefresh(Date.now()); setPlayerRefresh((value) => value + 1); }}>Refresh preview <span aria-hidden="true">↻</span></button>
        </div>
      </div>
      <div className={styles.mapHeading}>
        <p role="status">{visibleMarkers.length} {visibleMarkers.length === 1 ? "camera" : "cameras"} · {region === "All regions" ? "Colorado" : region}</p>
        <p id="map-help">Hover or tap a snowflake to preview</p>
      </div>
      <div className={styles.mapShell}>
        <div className={styles.mapArea}>
        <div className={styles.mapControls} aria-label="Map zoom">
          <button type="button" aria-label="Zoom in" disabled={zoom >= 2.5} onClick={() => setZoom((value) => Math.min(2.5, value + .5))}>+</button>
          <button type="button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom((value) => Math.max(1, value - .5))}>−</button>
          <button type="button" aria-label="Reset map zoom" onClick={() => setZoom(1)}>Reset</button>
        </div>
        <div className={styles.mapViewport} tabIndex={0} aria-label="Scrollable Colorado map" aria-describedby="map-help">
          <div className={styles.mapCanvas} ref={canvasRef} style={{ width: `${zoom * 100}%` }}>
            <svg className={styles.baseMap} viewBox={`0 0 ${COLORADO_MAP_WIDTH} ${COLORADO_MAP_HEIGHT}`} role="img" aria-label="Map of Colorado with county boundaries and cities">
              <defs>
                <linearGradient id="colorado-fill" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#19364c" /><stop offset="1" stopColor="#102131" /></linearGradient>
              </defs>
              <path d={coloradoStatePath} fill="url(#colorado-fill)" className={styles.stateOutline} />
              <g className={styles.counties}>{coloradoCountyPaths.map((path, index) => <path key={index} d={path} />)}</g>
              <text x="744" y="580" className={styles.stateName} textAnchor="middle">COLORADO</text>
              <g className={styles.cities}>
                {cities.map((city) => {
                  const point = projectColoradoCoordinates(city.longitude, city.latitude);
                  return <g key={city.name} transform={`translate(${point.x} ${point.y})`}><circle r="3" /><text x="9" y="4">{city.name}</text></g>;
                })}
              </g>
            </svg>
            <svg className={styles.leaders} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
              {visibleMarkers.map((marker) => <g key={marker.camera.id} className={marker.camera.id === activeId ? styles.activeLeader : undefined}><line x1={marker.anchorX} y1={marker.anchorY} x2={marker.x} y2={marker.y} /><circle cx={marker.anchorX} cy={marker.anchorY} r="2" /></g>)}
            </svg>
            {visibleMarkers.map(({ camera, x, y }) => {
              const isActive = camera.id === activeId;
              return (
                <div key={camera.id} className={`${styles.markerGroup} ${isActive ? styles.activeMarker : ""}`} style={{ left: x, top: y }}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") openCamera(camera.id); }}>
                  <button type="button" className={`${styles.snowflake} ${camera.preview.kind === "unavailable" ? styles.offlineMarker : ""}`}
                    ref={(element) => { if (element) markerRefs.current.set(camera.id, element); else markerRefs.current.delete(camera.id); }}
                    aria-label={`${camera.resort} — ${camera.name}${camera.preview.kind === "unavailable" ? " (currently unavailable)" : ""}`}
                    aria-expanded={isActive} aria-controls="camera-preview-panel"
                    onFocus={() => { if (!skipFocus.current) openCamera(camera.id); }}
                    onClick={(event) => {
                      openCamera(camera.id);
                      const fromKeyboard = event.detail === 0;
                      window.requestAnimationFrame(() => {
                        if (fromKeyboard) closePreviewRef.current?.focus();
                        else if (window.matchMedia("(max-width: 1000px)").matches) {
                          previewPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        }
                      });
                    }}>
                    <Snowflake />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        {!visibleMarkers.length ? <div className={styles.empty}><h2>No cameras match your search</h2><button type="button" onClick={() => { setQuery(""); setRegion("All regions"); }}>Show all cameras</button></div> : null}
        </div>
        <aside id="camera-preview-panel" ref={previewPanelRef} className={styles.previewPanel} aria-label="Camera preview">
          {activeCamera ? (
            <>
              <div className={styles.popupHeading}>
                <div><p className={styles.region}>{activeCamera.region}</p><h2>{activeCamera.resort}</h2><p className={styles.cameraName}>{activeCamera.name}</p></div>
                <button ref={closePreviewRef} type="button" className={styles.closePreview} aria-label="Close camera preview" onClick={() => dismissCamera(true)}>×</button>
              </div>
              <CameraPreview key={activeCamera.id} camera={activeCamera} refresh={activeCamera.preview.kind === "image" ? imageRefresh : playerRefresh} />
              <div className={styles.popupDetails}>
                <p className={styles.mode}>{activeCamera.previewLabel}</p>
                {activeCamera.note ? <p className={styles.cameraNote}>{activeCamera.note}</p> : null}
                <a className={styles.sourceLink} href={activeCamera.sourceUrl} target="_blank" rel="noopener noreferrer">Resort camera <span aria-hidden="true">↗</span><span className={styles.srOnly}> for {activeCamera.resort} {activeCamera.name} (new tab)</span></a>
              </div>
            </>
          ) : (
            <div className={styles.previewPrompt}>
              <Snowflake />
              <h2>Camera preview</h2>
              <p>Hover or tap a snowflake to see the snow here.</p>
            </div>
          )}
        </aside>
      </div>
      <div className={styles.mapFootnote}>
        <p>Approximate resort locations. Nearby snowflakes are spread apart for selection; lines point to their resorts. Zoom in, then scroll to explore.</p>
        <p>Locations: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors</a> · Boundaries: {COLORADO_MAP_SOURCE}</p>
      </div>
    </section>
  );
}
