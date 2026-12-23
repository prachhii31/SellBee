"use client";

// Browser-only (Leaflet needs `window`): import with next/dynamic and { ssr: false }.
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import type L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { OSM_ATTRIBUTION, OSM_TILES, pinIcon } from "./map-shared";

export type PickedLocation = { lat: number; lng: number; area?: string };
type LatLng = { lat: number; lng: number };

const INDIA: LatLng = { lat: 20.5937, lng: 78.9629 };

/** Free reverse geocoding (pin → "Andheri West, Mumbai, Maharashtra"). Max ~1 request/second. */
async function areaName({ lat, lng }: LatLng): Promise<string | undefined> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=16&accept-language=en&lat=${lat}&lon=${lng}`;
  const res = await fetch(url);
  if (!res.ok) return undefined;
  const { address: a = {} } = (await res.json()) as { address?: Record<string, string> };
  const parts = [a.suburb ?? a.neighbourhood ?? a.road, a.city ?? a.town ?? a.village ?? a.county, a.state];
  return parts.filter(Boolean).join(", ") || undefined;
}

/** Moves the map when the pin changes (MapContainer ignores prop changes after mount). */
function FollowPin({ pin }: { pin: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (pin) map.setView(pin, Math.max(map.getZoom(), 15));
  }, [pin, map]);
  return null;
}

/** Tap anywhere on the map to move the pin there. */
function ClickToMove({ onPick }: { onPick: (p: LatLng) => void }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

/** Map with one draggable pin. Starts at the browser's location if the user allows it. */
export function LocationPicker({ onChange }: { onChange: (loc: PickedLocation) => void }) {
  const [pin, setPin] = useState<LatLng | null>(null);
  const [area, setArea] = useState<string>();
  // Browsers without geolocation count as "denied" from the start.
  const [denied, setDenied] = useState<boolean>(() => typeof navigator !== "undefined" && !navigator.geolocation);

  /** Every pin move goes through here: clear the old area name until the new one arrives. */
  const movePin = (p: LatLng) => {
    setArea(undefined);
    setPin(p);
  };

  // Ask the browser once for the current position.
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (p) => movePin({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setDenied(true),
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  }, []);

  // Look up the area name each time the pin settles (click or drag end, never while dragging).
  useEffect(() => {
    if (!pin) return;
    let cancelled = false;
    onChange(pin);
    areaName(pin)
      .then((name) => {
        if (cancelled) return;
        setArea(name);
        onChange({ ...pin, area: name });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pin]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <MapContainer center={INDIA} zoom={5} className="h-72 rounded-md" scrollWheelZoom>
        <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} />
        <FollowPin pin={pin} />
        <ClickToMove onPick={movePin} />
        {pin && (
          <Marker
            position={pin}
            icon={pinIcon}
            draggable
            eventHandlers={{
              dragend: (e) => {
                const p = (e.target as L.Marker).getLatLng();
                movePin({ lat: p.lat, lng: p.lng });
              },
            }}
          />
        )}
      </MapContainer>
      <p className="mt-2 text-sm text-gray-500">
        {denied && !pin
          ? "Location access is off. Tap the map to drop a pin."
          : (area ?? "Drag the pin or tap the map to choose a meetup spot.")}
      </p>
    </div>
  );
}
