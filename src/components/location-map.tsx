"use client";

import { useEffect, useRef, useState } from "react";

const DEFAULT_CENTER: [number, number] = [31.5204, 74.3587];
const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

type Coordinates = { latitude: number; longitude: number };

function initialCoordinates(latitude?: number | null, longitude?: number | null): Coordinates | null {
  return typeof latitude === "number" && typeof longitude === "number" ? { latitude, longitude } : null;
}

function Attribution() {
  return (
    <p className="text-xs text-[var(--muted)]">
      Map data © <a className="underline" href="https://www.openstreetmap.org/copyright" rel="noreferrer" target="_blank">OpenStreetMap contributors</a>.
    </p>
  );
}

export function LocationPicker({ latitude, longitude }: { latitude?: number | null; longitude?: number | null }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [point, setPoint] = useState(() => initialCoordinates(latitude, longitude));
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!mapRef.current) return;
    const startingPoint = initialCoordinates(latitude, longitude);
    let active = true;
    let map: import("leaflet").Map | null = null;
    let resizeFrame: number | null = null;

    void import("leaflet").then((L) => {
      if (!active || !mapRef.current) return;
      const center: [number, number] = startingPoint
        ? [startingPoint.latitude, startingPoint.longitude]
        : DEFAULT_CENTER;
      map = L.map(mapRef.current).setView(center, startingPoint ? 12 : 5);
      L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 })
        .on("tileerror", () => active && setLoadFailed(true))
        .addTo(map);
      let marker = startingPoint ? L.circleMarker(center, { radius: 8, color: "#084c39", fillColor: "#0d6b4f", fillOpacity: 1 }).addTo(map) : null;
      map.on("click", (event: import("leaflet").LeafletMouseEvent) => {
        const coordinates = { latitude: event.latlng.lat, longitude: event.latlng.lng };
        if (marker) marker.setLatLng(event.latlng);
        else marker = L.circleMarker(event.latlng, { radius: 8, color: "#084c39", fillColor: "#0d6b4f", fillOpacity: 1 }).addTo(map!);
        setPoint(coordinates);
      });
      resizeFrame = window.requestAnimationFrame(() => map?.invalidateSize());
    }).catch(() => active && setLoadFailed(true));

    return () => {
      active = false;
      if (resizeFrame !== null) window.cancelAnimationFrame(resizeFrame);
      map?.remove();
    };
  }, [latitude, longitude]);

  return (
    <div className="grid gap-2">
      {point ? <><input name="latitude" type="hidden" value={point.latitude} /><input name="longitude" type="hidden" value={point.longitude} /></> : null}
      <div aria-label="Select location on OpenStreetMap" className="h-64 overflow-hidden rounded-xl border border-[var(--line)]" ref={mapRef} />
      {loadFailed ? <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900">The map could not load. Check your connection and try again before saving this profile.</p> : <p className="text-sm text-[var(--muted)]">Click the map to select your exact location. A selection is required before saving.</p>}
      <Attribution />
    </div>
  );
}

export function PublicLocationMap({ latitude, longitude, label }: { latitude: number; longitude: number; label: string }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!mapRef.current) return;
    let active = true;
    let map: import("leaflet").Map | null = null;
    let resizeFrame: number | null = null;

    void import("leaflet").then((L) => {
      if (!active || !mapRef.current) return;
      const center: [number, number] = [latitude, longitude];
      map = L.map(mapRef.current, { dragging: false, scrollWheelZoom: false }).setView(center, 13);
      L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 })
        .on("tileerror", () => active && setLoadFailed(true))
        .addTo(map);
      L.circleMarker(center, { radius: 8, color: "#084c39", fillColor: "#0d6b4f", fillOpacity: 1 }).addTo(map);
      resizeFrame = window.requestAnimationFrame(() => map?.invalidateSize());
    }).catch(() => active && setLoadFailed(true));

    return () => {
      active = false;
      if (resizeFrame !== null) window.cancelAnimationFrame(resizeFrame);
      map?.remove();
    };
  }, [latitude, longitude]);

  return (
    <div className="grid gap-2">
      <div aria-label={`Map of ${label}`} className="h-64 overflow-hidden rounded-xl border border-[var(--line)]" ref={mapRef} />
      {loadFailed ? <p className="text-sm text-[var(--muted)]">Map unavailable. {label}</p> : null}
      <Attribution />
    </div>
  );
}
