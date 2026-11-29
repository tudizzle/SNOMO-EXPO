"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker, LayerGroup } from "leaflet";
import { snowStakeResorts, type SnowStakeResort } from "@/data/snow-stake-resorts";
import { CameraPreview } from "./camera-preview";
import "leaflet/dist/leaflet.css";
import styles from "./topo-map.module.css";

const flake = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">' +
  [0, 60, 120, 180, 240, 300].map((angle) => `<path d="M12 12V2m0 5-3-3m3 3 3-3" transform="rotate(${angle} 12 12)" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>`).join("") + '</svg>';

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function SnowStakeTopoMap() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [imageRefresh, setImageRefresh] = useState(0);
  const [playerRefresh, setPlayerRefresh] = useState(0);
  const [mapReady, setMapReady] = useState(false);
  const [tileWarning, setTileWarning] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [mapGeneration, setMapGeneration] = useState(0);
  const mapElement = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const chooserRef = useRef<HTMLSelectElement>(null);
  const markerRefs = useRef(new Map<string, Marker>());
  const activeResortRef = useRef<string | null>(null);
  const hoverPausedUntil = useRef(0);
  const selectionRef = useRef<(resort: SnowStakeResort, reveal: boolean, keyboard: boolean) => void>(() => {});
  const activeResort = snowStakeResorts.find((resort) => resort.cameras.some((camera) => camera.id === activeId));
  const activeCamera = activeResort?.cameras.find((camera) => camera.id === activeId);

  selectionRef.current = (resort, reveal, keyboard) => {
    setActiveId((previous) => resort.cameras.some((camera) => camera.id === previous) ? previous : resort.cameras[0].id);
    if (reveal) window.requestAnimationFrame(() => {
      if (keyboard) closeRef.current?.focus();
      else if (window.matchMedia("(max-width: 900px)").matches) panelRef.current?.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
    });
  };

  useEffect(() => {
    activeResortRef.current = activeResort?.name ?? null;
    markerRefs.current.forEach((marker, name) => {
      const element = marker.getElement();
      element?.classList.toggle(styles.selectedPin, name === activeResort?.name);
      element?.setAttribute("aria-expanded", String(name === activeResort?.name));
    });
  }, [activeResort]);

  useEffect(() => {
    setImageRefresh(Date.now());
    const refresh = () => { if (document.visibilityState === "visible") setImageRefresh(Date.now()); };
    const interval = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(interval); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  useEffect(() => {
    const element = mapElement.current;
    if (!element) return;
    let disposed = false;
    let started = false;
    let map: LeafletMap | null = null;
    let layer: LayerGroup | null = null;
    let resizeObserver: ResizeObserver | null = null;
    const markerRegistry = markerRefs.current;
    setMapReady(false);
    setMapError(false);
    setTileWarning(false);

    async function initialize() {
      if (started || disposed) return;
      started = true;
      try {
        const L = await import("leaflet");
        if (disposed || !element) return;
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        map = L.map(element, {
          scrollWheelZoom: false, zoomSnap: .25, zoomDelta: .5,
          minZoom: 6.5, maxZoom: 14, maxBounds: [[36.7, -109.5], [41.2, -104.4]],
          maxBoundsViscosity: .8, zoomAnimation: !reduceMotion, fadeAnimation: !reduceMotion,
          markerZoomAnimation: !reduceMotion,
        });
        mapRef.current = map;
        map.on("movestart", () => { hoverPausedUntil.current = Date.now() + 1200; });
        const bounds = L.latLngBounds(snowStakeResorts.map((resort) => [resort.latitude, resort.longitude]));
        map.fitBounds(bounds, { padding: [24, 24], maxZoom: 8.5, animate: false });
        const tiles = L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png", {
          subdomains: "abc", maxZoom: 17,
          attribution: 'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Map rendering: &copy; <a href="https://opentopomap.org/about">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)',
        });
        tiles.on("tileerror", () => { if (!disposed) setTileWarning(true); });
        tiles.addTo(map);
        layer = L.layerGroup().addTo(map);

        function drawMarkers() {
          if (!map || !layer) return;
          layer.clearLayers();
          markerRegistry.clear();
          const remaining = [...snowStakeResorts];
          const groups: SnowStakeResort[][] = [];
          while (remaining.length) {
            const group = [remaining.shift()!];
            for (let index = 0; index < group.length; index++) {
              const point = map.project([group[index].latitude, group[index].longitude], map.getZoom());
              for (let other = remaining.length - 1; other >= 0; other--) {
                const next = map.project([remaining[other].latitude, remaining[other].longitude], map.getZoom());
                if (point.distanceTo(next) < 46) group.push(...remaining.splice(other, 1));
              }
            }
            groups.push(group);
          }
          for (const group of groups) {
            const clustered = group.length > 1;
            const latitude = group.reduce((sum, resort) => sum + resort.latitude, 0) / group.length;
            const longitude = group.reduce((sum, resort) => sum + resort.longitude, 0) / group.length;
            const name = clustered ? `${group.length} nearby resorts — zoom in` : `${group[0].name} — camera preview`;
            const marker = L.marker([latitude, longitude], {
              icon: L.divIcon({
                html: clustered ? `${flake}<span>${group.length}</span>` : flake,
                className: `${styles.pin} ${clustered ? styles.clusterPin : ""} ${group.some((resort) => resort.name === activeResortRef.current) ? styles.selectedPin : ""}`,
                iconSize: [40, 40], iconAnchor: [20, 20],
              }), title: name, keyboard: true,
            }).addTo(layer);
            const node = marker.getElement();
            node?.setAttribute("aria-label", name);
            if (!clustered) {
              node?.setAttribute("aria-controls", "topo-camera-preview-panel");
              node?.setAttribute("aria-expanded", String(group[0].name === activeResortRef.current));
              markerRegistry.set(group[0].name, marker);
            }
            const tooltip = document.createElement("span");
            tooltip.textContent = clustered ? `${group.length} nearby resorts — select to zoom` : group[0].name;
            marker.bindTooltip(tooltip, { direction: "top" });
            marker.on("click", (event) => {
              if (clustered && map) {
                map.fitBounds(L.latLngBounds(group.map((resort) => [resort.latitude, resort.longitude])).pad(.4), { maxZoom: 13.5, animate: !reduceMotion });
                map.getContainer().focus();
              } else {
                selectionRef.current(group[0], true, event.originalEvent instanceof KeyboardEvent);
              }
            });
            if (!clustered) {
              marker.on("mouseover", () => {
                if (Date.now() >= hoverPausedUntil.current) selectionRef.current(group[0], false, false);
              });
              node?.addEventListener("focus", () => selectionRef.current(group[0], false, false));
              // Leaflet's synthetic click may carry a MouseEvent for keyboard activation.
              node?.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") { event.preventDefault(); event.stopPropagation(); }
              });
              node?.addEventListener("keyup", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  event.stopPropagation();
                  selectionRef.current(group[0], true, true);
                }
              });
            }
          }
        }
        drawMarkers();
        map.on("zoomend", drawMarkers);
        resizeObserver = new ResizeObserver(() => map?.invalidateSize({ pan: false }));
        resizeObserver.observe(element);
        if (!disposed) setMapReady(true);
      } catch {
        if (!disposed) { setMapError(true); setMapReady(false); }
        map?.remove();
        map = null;
        mapRef.current = null;
      }
    }

    const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { observer?.disconnect(); void initialize(); }
    }, { rootMargin: "240px" }) : null;
    if (observer) observer.observe(element); else void initialize();
    return () => {
      disposed = true;
      observer?.disconnect();
      resizeObserver?.disconnect();
      markerRegistry.clear();
      map?.remove();
      if (mapRef.current === map) mapRef.current = null;
    };
  }, [mapGeneration]);

  function showAllResorts() {
    const map = mapRef.current;
    if (map) map.fitBounds(snowStakeResorts.map((resort) => [resort.latitude, resort.longitude]), { padding: [24, 24], maxZoom: 8.5, animate: false });
  }

  function closePreview() {
    // The resort chooser remains stable when clustered markers change at zoom.
    chooserRef.current?.focus();
    setActiveId(null);
  }

  return (
    <section className={styles.section} aria-labelledby="topo-map-title" onKeyDown={(event) => {
      if (event.key === "Escape" && activeCamera) { event.preventDefault(); closePreview(); }
    }}>
      <header className={styles.heading}>
        <div><p className={styles.eyebrow}>Another way to explore</p><h2 id="topo-map-title">Explore the mountain map</h2><p>Find cameras across Colorado’s mountain country. Snowflakes mark approximate resort locations.</p></div>
      </header>
      <div className={styles.toolbar}>
        <label><span className={styles.srOnly}>Choose a resort on terrain map</span><select ref={chooserRef} value={activeResort?.name ?? ""} onChange={(event) => {
          const resort = snowStakeResorts.find((item) => item.name === event.target.value);
          if (!resort) { setActiveId(null); return; }
          hoverPausedUntil.current = Date.now() + 1200;
          mapRef.current?.setView([resort.latitude, resort.longitude], 11, { animate: false });
          selectionRef.current(resort, true, false);
        }}><option value="">Choose a resort…</option>{snowStakeResorts.map((resort) => <option key={resort.name} value={resort.name}>{resort.name}</option>)}</select></label>
        <button type="button" onClick={showAllResorts} disabled={!mapReady}>Show all resorts</button>
      </div>
      <div className={styles.layout}>
        <div className={styles.mapColumn}>
          <div className={styles.mapFrame}>
            <div ref={mapElement} className={styles.map} role="region" aria-label="Topographic map of Colorado mountain resorts" />
            {!mapReady && !mapError ? <p className={styles.mapStatus}>Loading terrain map…</p> : null}
            {mapError ? <div className={styles.mapStatus}><p>The map couldn’t load. Choose a resort above to view its cameras.</p><button type="button" onClick={() => setMapGeneration((value) => value + 1)}>Retry map</button></div> : null}
          </div>
          {tileWarning ? <p className={styles.warning}>Some terrain tiles are unavailable. Camera previews still work. <button type="button" onClick={() => setMapGeneration((value) => value + 1)}>Reload map</button></p> : null}
          <p className={styles.mapHelp}>Numbered snowflakes group nearby resorts. Select one to zoom in, then choose a camera. Drag to explore; use + and − to zoom.</p>
        </div>
        <aside id="topo-camera-preview-panel" ref={panelRef} className={styles.panel} aria-label="Terrain map camera preview">
          {activeCamera && activeResort ? <>
            <header className={styles.panelHeading}><div><p className={styles.eyebrow}>{activeCamera.region}</p><h3>{activeCamera.resort}</h3></div><button ref={closeRef} type="button" className={styles.close} aria-label="Close terrain map camera preview" onClick={closePreview}>×</button></header>
            <CameraPreview key={activeCamera.id} camera={activeCamera} refresh={activeCamera.preview.kind === "image" ? imageRefresh : playerRefresh} />
            <div className={styles.details}>
              {activeResort.cameras.length > 1 ? <label className={styles.viewLabel}><span>Camera view on terrain map</span><select value={activeCamera.id} onChange={(event) => setActiveId(event.target.value)}>{activeResort.cameras.map((camera) => <option key={camera.id} value={camera.id}>{camera.name}</option>)}</select></label> : <h4>{activeCamera.name}</h4>}
              <p>{activeCamera.previewLabel}</p>
              {activeCamera.note ? <p>{activeCamera.note}</p> : null}
              <a href={activeCamera.sourceUrl} target="_blank" rel="noopener noreferrer">Open resort camera <span aria-hidden="true">↗</span><span className={styles.srOnly}> for {activeCamera.resort} {activeCamera.name} (new tab)</span></a>
              <button type="button" className={styles.refresh} onClick={() => { setImageRefresh(Date.now()); setPlayerRefresh((value) => value + 1); }}>Refresh map preview ↻</button>
            </div>
          </> : <div className={styles.prompt}><span aria-hidden="true">❄</span><h3>Camera preview</h3><p>Choose a snowflake or a resort to see the snow here.</p></div>}
        </aside>
      </div>
    </section>
  );
}
