import { useEffect, useMemo } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const defaultCenter = [10.35, 76.25];

const stopIcon = (index) =>
  L.divIcon({
    className: "journey-map-marker",
    html: `<span>${index + 1}</span>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

const snapshotIcon = () =>
  L.divIcon({
    className: "journey-map-marker location-map-marker",
    html: "<span>•</span>",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
  });

function MapClickHandler({ onChoose }) {
  useMapEvents({
    click(event) {
      onChoose([event.latlng.lat, event.latlng.lng]);
    },
  });
  return null;
}

function MapViewport({ points }) {
  const map = useMap();

  useEffect(() => {
    if (points.length > 1) {
      map.fitBounds(points, { padding: [32, 32] });
    } else if (points.length === 1) {
      map.setView(points[0], 11);
    }
  }, [map, points]);

  return null;
}

export default function JourneyMap({
  stops = [],
  routeCoordinates = [],
  selectedStop,
  onChooseCoordinate,
  readOnly = false,
  locationSnapshot,
}) {
  const points = useMemo(
    () => {
      const routePoints = stops
        .filter((stop) => Number.isFinite(stop.latitude) && Number.isFinite(stop.longitude))
        .map((stop) => [stop.latitude, stop.longitude]);
      if (
        locationSnapshot &&
        Number.isFinite(locationSnapshot.latitude) &&
        Number.isFinite(locationSnapshot.longitude)
      ) {
        routePoints.push([locationSnapshot.latitude, locationSnapshot.longitude]);
      }
      return routePoints;
    },
    [stops, locationSnapshot],
  );
  const roadPath = useMemo(
    () =>
      routeCoordinates.length
        ? routeCoordinates.map(([longitude, latitude]) => [latitude, longitude])
        : points,
    [points, routeCoordinates],
  );

  return (
    <div className="journey-map-frame">
      {!readOnly && (
        <p className="map-hint">
          Select a stop, then click the map to place it. Map coordinates are approximate.
        </p>
      )}
      <MapContainer
        center={defaultCenter}
        zoom={7}
        scrollWheelZoom={false}
        className="journey-map"
      >
        <MapViewport points={points} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {!readOnly && onChooseCoordinate && (
          <MapClickHandler onChoose={onChooseCoordinate} />
        )}
        {stops.map((stop, index) =>
          Number.isFinite(stop.latitude) && Number.isFinite(stop.longitude) ? (
            <Marker
              key={`${index}-${stop.name}`}
              position={[stop.latitude, stop.longitude]}
              icon={stopIcon(index)}
            />
          ) : null,
        )}
        {roadPath.length > 1 && (
          <Polyline
            positions={roadPath}
            pathOptions={{ color: "#1762b3", weight: 5, opacity: 0.8 }}
          />
        )}
        {locationSnapshot &&
          Number.isFinite(locationSnapshot.latitude) &&
          Number.isFinite(locationSnapshot.longitude) && (
            <Marker
              position={[locationSnapshot.latitude, locationSnapshot.longitude]}
              icon={snapshotIcon()}
            />
          )}
      </MapContainer>
    </div>
  );
}
