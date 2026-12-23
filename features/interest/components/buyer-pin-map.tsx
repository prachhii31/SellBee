"use client";

// Browser-only (Leaflet needs `window`): import with next/dynamic and { ssr: false }.
import "leaflet/dist/leaflet.css";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import { OSM_ATTRIBUTION, OSM_TILES, pinIcon } from "./map-shared";

/** Read-only map showing the buyer's chosen meetup pin. */
export function BuyerPinMap({ lat, lng }: { lat: number; lng: number }) {
  return (
    <MapContainer center={{ lat, lng }} zoom={15} className="h-48 rounded-md" scrollWheelZoom={false}>
      <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} />
      <Marker position={{ lat, lng }} icon={pinIcon} />
    </MapContainer>
  );
}
