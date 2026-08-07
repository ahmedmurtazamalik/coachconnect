"use client";

import { useEffect, useRef, useState } from "react";

type LatLng = { lat: number; lng: number };
type GoogleMarker = { setPosition: (position: LatLng) => void };
type GoogleMap = { addListener: (event: string, callback: (event: { latLng: { lat(): number; lng(): number } }) => void) => void };

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (element: HTMLElement, options: object) => GoogleMap;
        Marker: new (options: object) => GoogleMarker;
      };
    };
  }
}

let googleMapsPromise: Promise<void> | null = null;

function loadGoogleMaps(key: string): Promise<void> {
  if (window.google) return Promise.resolve();
  if (googleMapsPromise) return googleMapsPromise;
  googleMapsPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.id = "coachconnect-google-maps";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("GOOGLE_MAPS_LOAD_FAILED"));
    document.head.appendChild(script);
  });
  return googleMapsPromise;
}

export function LocationPicker({ latitude, longitude }: { latitude?: number | null; longitude?: number | null }) {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const mapRef = useRef<HTMLDivElement>(null);
  const initialPoint = latitude !== null && latitude !== undefined && longitude !== null && longitude !== undefined
    ? { latitude, longitude }
    : null;
  const [point, setPoint] = useState(initialPoint);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!key || !mapRef.current) return;
    const startingPoint = latitude !== null && latitude !== undefined && longitude !== null && longitude !== undefined
      ? { latitude, longitude }
      : null;
    let active = true;
    loadGoogleMaps(key).then(() => {
      if (!active || !mapRef.current || !window.google) return;
      const center = startingPoint ? { lat: startingPoint.latitude, lng: startingPoint.longitude } : { lat: 31.5204, lng: 74.3587 };
      const map = new window.google.maps.Map(mapRef.current, { center, zoom: startingPoint ? 12 : 5 });
      let marker: GoogleMarker | null = startingPoint ? new window.google.maps.Marker({ position: center, map }) : null;
      map.addListener("click", (event) => {
        const position = { lat: event.latLng.lat(), lng: event.latLng.lng() };
        if (marker) marker.setPosition(position);
        else marker = new window.google!.maps.Marker({ position, map });
        setPoint({ latitude: position.lat, longitude: position.lng });
      });
    }).catch(() => active && setLoadFailed(true));
    return () => { active = false; };
  }, [key, latitude, longitude]);

  const unavailable = !key || loadFailed;
  return (
    <div className="grid gap-2">
      {point ? <><input name="latitude" type="hidden" value={point.latitude} /><input name="longitude" type="hidden" value={point.longitude} /></> : null}
      {!unavailable ? <><div aria-label="Select location on Google Maps" className="h-64 rounded-xl border border-[var(--line)]" ref={mapRef} /><p className="text-sm text-[var(--muted)]">Click the map to select your exact location. A selection is required before saving.</p></> : <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-900">Google Maps is unavailable. Configure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY and select a map location before saving this profile.</p>}
    </div>
  );
}

export function PublicLocationMap({ latitude, longitude, label }: { latitude: number; longitude: number; label: string }) {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) return <p className="rounded-xl bg-[var(--background)] p-4 text-sm text-[var(--muted)]">Google map unavailable. {label}</p>;
  return <iframe className="h-64 w-full rounded-xl border-0" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://www.google.com/maps/embed/v1/view?key=${encodeURIComponent(key)}&center=${latitude},${longitude}&zoom=13`} title={`Map of ${label}`} />;
}
