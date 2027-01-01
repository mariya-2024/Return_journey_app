import { useCallback, useEffect, useState } from "react";
import JourneyMap from "../components/JourneyMap.jsx";
import api from "../services/api.js";

function formatDeparture(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatSnapshot(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function BookingDashboardPage({ role }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [locationSnapshots, setLocationSnapshots] = useState({});
  const [locationDrafts, setLocationDrafts] = useState({});
  const [sharingJourneyId, setSharingJourneyId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const { data } = await api.get("/bookings/mine");
      setBookings(data.bookings);
      if (role === "passenger" || role === "driver") {
        const acceptedJourneyIds = [
          ...new Set(
            data.bookings
              .filter((booking) => booking.status === "accepted" && booking.journey?.id)
              .map((booking) => booking.journey.id),
          ),
        ];
        const snapshots = await Promise.all(
          acceptedJourneyIds.map(async (journeyId) => {
            try {
              const locationResponse = await api.get(`/location/journeys/${journeyId}`);
              return [journeyId, locationResponse.data.locationSnapshot];
            } catch {
              return [journeyId, null];
            }
          }),
        );
        setLocationSnapshots(Object.fromEntries(snapshots));
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.error ?? "Couldn't load booking requests.");
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function decide(id, decision) {
    setUpdatingId(id);
    setNotice("");
    setErrorMessage("");
    try {
      await api.patch(`/bookings/${id}/status`, { decision });
      setNotice(decision === "accept" ? "Booking accepted and one seat reserved." : "Booking rejected.");
      await loadBookings();
    } catch (error) {
      setErrorMessage(error.response?.data?.error ?? "Couldn't update this booking.");
    } finally {
      setUpdatingId(null);
    }
  }

  function updateLocationDraft(journeyId, field, value) {
    setLocationDrafts((current) => ({
      ...current,
      [journeyId]: {
        latitude: current[journeyId]?.latitude ?? "",
        longitude: current[journeyId]?.longitude ?? "",
        [field]: value,
      },
    }));
  }

  function useCurrentPosition(journeyId) {
    setErrorMessage("");
    setNotice("");
    if (!navigator.geolocation) {
      setErrorMessage("This browser does not support location sharing.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationDrafts((current) => ({
          ...current,
          [journeyId]: {
            latitude: position.coords.latitude.toFixed(6),
            longitude: position.coords.longitude.toFixed(6),
          },
        }));
      },
      () => setErrorMessage("Couldn't read your current position."),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }

  async function shareLocation(journeyId) {
    const draft = locationDrafts[journeyId];
    const latitude = Number(draft?.latitude);
    const longitude = Number(draft?.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      setErrorMessage("Enter a valid latitude and longitude.");
      return;
    }

    setSharingJourneyId(journeyId);
    setErrorMessage("");
    setNotice("");
    try {
      const { data } = await api.patch(`/location/journeys/${journeyId}`, {
        latitude,
        longitude,
      });
      setLocationSnapshots((current) => ({
        ...current,
        [journeyId]: data.locationSnapshot,
      }));
      setNotice("Latest location snapshot shared with confirmed passengers.");
    } catch (error) {
      setErrorMessage(error.response?.data?.error ?? "Couldn't share the location snapshot.");
    } finally {
      setSharingJourneyId(null);
    }
  }

  const title = role === "driver" ? "Booking requests" : "Your bookings";
  const pendingCount = bookings.filter((booking) => booking.status === "pending").length;

  return (
    <main className="bookings-page">
      <section className="journeys-heading">
        <div>
          <span className="eyebrow">{role === "driver" ? "Driver workspace" : "Passenger workspace"}</span>
          <h1>{title}</h1>
          <p>
            {role === "driver"
              ? "Accept a request to confirm the booking and reserve one seat."
              : "Track each request until the driver accepts or rejects it."}
          </p>
        </div>
        {role === "driver" && <span className="journey-count">{pendingCount} pending</span>}
      </section>

      {notice && <p className="form-success booking-feedback" role="status">{notice}</p>}
      {errorMessage && <p className="form-error booking-feedback" role="alert">{errorMessage}</p>}
      {loading ? (
        <p className="empty-journeys">Loading bookings…</p>
      ) : bookings.length === 0 ? (
        <p className="empty-journeys">
          {role === "driver"
            ? "No booking requests yet."
            : "No bookings yet. Search for a ride and send a request."}
        </p>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const person = role === "driver" ? booking.passenger : booking.driver;
            return (
              <article className="booking-card" key={booking.id}>
                <header className="booking-card-header">
                  <div>
                    <span className="section-kicker">{role === "driver" ? "Passenger" : "Driver"}</span>
                    <h2>{person?.name ?? "Account"}</h2>
                    {person?.phone && <a className="booking-phone" href={`tel:${person.phone}`}>{person.phone}</a>}
                    {role === "passenger" && person?.vehicleType && (
                      <p className="vehicle-detail">
                        {person.vehicleType}
                        {person.vehicleNumber ? ` · ${person.vehicleNumber}` : ""}
                      </p>
                    )}
                  </div>
                  <span className={`status-pill status-${booking.status}`}>{booking.status}</span>
                </header>

                <div className="booking-trip-line">
                  <span><strong>{booking.pickup}</strong></span>
                  <span aria-hidden="true">→</span>
                  <span><strong>{booking.drop}</strong></span>
                </div>
                <div className="booking-details-line">
                  <span>{booking.journey ? formatDeparture(booking.journey.departureAt) : "Journey unavailable"}</span>
                  <span>Offer: <strong>₹{booking.offerAmount}</strong></span>
                </div>
                {booking.journey && (
                  <JourneyMap
                    stops={booking.journey.stops}
                    routeCoordinates={booking.journey.route.coordinates}
                    readOnly
                    locationSnapshot={
                      booking.status === "accepted"
                        ? locationSnapshots[booking.journey.id] ?? null
                        : null
                    }
                  />
                )}
                {booking.status === "accepted" && role === "passenger" && (
                  <div className="location-snapshot" role="status">
                    {locationSnapshots[booking.journey.id] ? (
                      <>
                        <strong>Latest shared location</strong>
                        <span>
                          {locationSnapshots[booking.journey.id].latitude.toFixed(6)},{" "}
                          {locationSnapshots[booking.journey.id].longitude.toFixed(6)}
                        </span>
                        <small>
                          Shared {formatSnapshot(locationSnapshots[booking.journey.id].sharedAt)}
                        </small>
                      </>
                    ) : (
                      <>
                        <strong>Waiting for a location snapshot</strong>
                        <small>The driver has not shared a location for this trip yet.</small>
                      </>
                    )}
                  </div>
                )}
                {booking.status === "accepted" && role === "driver" && booking.journey && (
                  <div className="location-share-panel">
                    <div className="location-share-heading">
                      <div>
                        <strong>One-time location snapshot</strong>
                        <small>Update the latest position only; this is not live tracking.</small>
                      </div>
                      {locationSnapshots[booking.journey.id] && (
                        <span>
                          Shared {formatSnapshot(locationSnapshots[booking.journey.id].sharedAt)}
                        </span>
                      )}
                    </div>
                    <div className="location-share-fields">
                      <label className="form-field">
                        Latitude
                        <input
                          type="number"
                          min="-90"
                          max="90"
                          step="any"
                          value={locationDrafts[booking.journey.id]?.latitude ?? ""}
                          onChange={(event) =>
                            updateLocationDraft(booking.journey.id, "latitude", event.target.value)
                          }
                        />
                      </label>
                      <label className="form-field">
                        Longitude
                        <input
                          type="number"
                          min="-180"
                          max="180"
                          step="any"
                          value={locationDrafts[booking.journey.id]?.longitude ?? ""}
                          onChange={(event) =>
                            updateLocationDraft(booking.journey.id, "longitude", event.target.value)
                          }
                        />
                      </label>
                    </div>
                    <div className="booking-actions">
                      <button
                        type="button"
                        className="button button-secondary"
                        onClick={() => useCurrentPosition(booking.journey.id)}
                      >
                        Use current position
                      </button>
                      <button
                        type="button"
                        className="button button-primary"
                        disabled={sharingJourneyId === booking.journey.id}
                        onClick={() => shareLocation(booking.journey.id)}
                      >
                        {sharingJourneyId === booking.journey.id ? "Sharing…" : "Share snapshot"}
                      </button>
                    </div>
                  </div>
                )}
                {booking.status === "accepted" && role === "passenger" && (
                  <p className="confirmed-note" role="status">
                    Confirmed — one seat is reserved. The driver's phone number is now available.
                  </p>
                )}
                {role === "driver" && booking.status === "pending" && (
                  <div className="booking-actions">
                    <button
                      type="button"
                      className="button button-primary"
                      disabled={updatingId === booking.id}
                      onClick={() => decide(booking.id, "accept")}
                    >
                      {updatingId === booking.id ? "Updating…" : "Accept · reserve 1 seat"}
                    </button>
                    <button
                      type="button"
                      className="button button-secondary"
                      disabled={updatingId === booking.id}
                      onClick={() => decide(booking.id, "reject")}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
