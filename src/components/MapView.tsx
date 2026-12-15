import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import type { MapDataResponse, MapRecord, PlaceRecord } from "../data/types";

/** Optional controlled records and selection for the Leaflet map. */
export type MapViewProps = {
  /** Records to plot; omit to fetch `data/mapdata.json`. An empty array plots none. */
  places?: PlaceRecord[];
  /** Place to center and zoom on, provided it has valid coordinates. */
  selected?: PlaceRecord | null;
  /** Called for clicked markers with an `LID`; fallback map records lack one. */
  onSelect?: (place: PlaceRecord) => void;
};

/** Parses decimal coordinates and rejects nonfinite or out-of-range values. */
function coordinates(place: MapRecord): L.LatLngTuple | null {
  const lat = Number.parseFloat(place.Latitude || "");
  const lng = Number.parseFloat(place.Longitude || "");
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? [lat, lng] : null;
}

/** Builds popup DOM using text nodes so dataset values are not interpreted as HTML. */
function popupContent(place: MapRecord) {
  const content = document.createElement("div");
  content.style.color = "#302b23";
  const name = document.createElement("strong");
  name.textContent = place.Name || "Unnamed location";
  content.append(name);
  [ [place.Type, place.Subtype === "N/A" ? "" : place.Subtype].filter(Boolean).join(" — "), place["Current Country"] ]
    .filter(Boolean).forEach((line) => {
      content.append(document.createElement("br"), document.createTextNode(line!));
    });
  return content;
}

/**
 * Displays clustered historical locations on OpenStreetMap tiles.
 *
 * @remarks
 * Can load its own JSON dataset or display caller-provided places. Records
 * without valid coordinates are skipped. Effects clean up the map, markers,
 * resize observer, and fallback request when replaced or unmounted.
 */
export default function MapView({ places, selected, onSelect }: MapViewProps = {}) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;
  const [defaultPlaces, setDefaultPlaces] = useState<MapRecord[]>([]);
  const [error, setError] = useState("");
  const records = places ?? defaultPlaces;

  useEffect(() => {
    if (places !== undefined) return;
    const controller = new AbortController();
    fetch(`${import.meta.env.BASE_URL}data/mapdata.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Map data unavailable");
        return response.json() as Promise<MapDataResponse>;
      })
      .then((data) => { if (!controller.signal.aborted) setDefaultPlaces(data["Map Data"]); })
      .catch(() => { if (!controller.signal.aborted) setError("Map locations could not be loaded."); });
    return () => controller.abort();
  }, [places === undefined]);

  useEffect(() => {
    if (!container.current) return;
    const map = L.map(container.current).setView([49, 15], 4.25);
    mapRef.current = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container.current);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.closePopup();
    const markers = L.markerClusterGroup();
    records.forEach((place) => {
      const position = coordinates(place);
      if (!position) return;
      const marker = L.circleMarker(position, {
        radius: 6, fillColor: "#fef", color: "#333", weight: 1, fillOpacity: 0.9,
      }).bindPopup(popupContent(place));
      marker.on("click", () => {
        if ("LID" in place) selectRef.current?.(place as PlaceRecord);
      });
      markers.addLayer(marker);
    });
    map.addLayer(markers);
    return () => { map.removeLayer(markers); };
  }, [records]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.closePopup();
    if (!selected) return;
    const position = coordinates(selected);
    if (!position) return;
    map.setView(position, Math.max(map.getZoom(), 10));
    L.popup().setLatLng(position).setContent(popupContent(selected)).openOn(map);
  }, [selected, records]);

  return (
    <>
      {error && <p role="alert">{error}</p>}
      <div ref={container} className="location-map" aria-label="Interactive map of historical locations"
        style={{ height: "625px", width: places === undefined ? "60%" : "100%" }} />
    </>
  );
}
