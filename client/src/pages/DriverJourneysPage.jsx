import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import JourneyMap from "../components/JourneyMap.jsx";
import api from "../services/api.js";

const emptyJourney = () => ({
  stops: [
    { name: "", latitude: null, longitude: null },
    { name: "", latitude: null, longitude: null },
  ],
  departureAt: "",
  pricePerSeat: "",
  seatsTotal: "1",
});

function formatDeparture(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function getErrorMessage(error) {
  if (error.response?.status === 502) {
    return error.response.data.error;
  }
  return error.response?.data?.error ?? "We couldn't complete that request. Please try again.";
}

export default function DriverJourneysPage() {
  const [journeys, setJourneys] = useState([]);
  const [journey, setJourney] = useState(emptyJourney);
  const [editingId, setEditingId] = useState(null);
  const [selectedStop, setSelectedStop] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");

  const loadJourneys = useCallback(async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const { data } = await api.get("/journeys/mine");
      setJourneys(data.journeys);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJourneys();
  }, [loadJourneys]);

  function updateField(event) {
    const { name, value } = event.target;
    setJourney((current) => ({ ...current, [name]: value }));
  }

  function updateStop(index, field, value) {
    setJourney((current) => ({
      ...current,
      stops: current.stops.map((stop, stopIndex) =>
        stopIndex === index
          ? {
              ...stop,
              [field]: field === "latitude" || field === "longitude"
                ? value === "" ? null : Number(value)
                : value,
            }
          : stop,
      ),
    }));
  }

  function chooseCoordinate([latitude, longitude]) {
    updateStop(selectedStop, "latitude", latitude);
    updateStop(selectedStop, "longitude", longitude);
  }

  function addStop() {
    if (journey.stops.length >= 25) return;
    const last = journey.stops.length - 1;
    setJourney((current) => ({
      ...current,
      stops: [
        ...current.stops.slice(0, last),
        { name: "", latitude: null, longitude: null },
        current.stops[last],
      ],
    }));
    setSelectedStop(last);
  }

  function removeStop(index) {
    if (journey.stops.length <= 2) return;
    setJourney((current) => ({
      ...current,
      stops: current.stops.filter((_, stopIndex) => stopIndex !== index),
    }));
    setSelectedStop((current) => Math.min(current, journey.stops.length - 2));
  }

  function startEditing(item) {
    setEditingId(item.id);
    setNotice("");
    setErrorMessage("");
    setJourney({
      stops: item.stops.map((stop) => ({ ...stop })),
      departureAt: toLocalDateTime(item.departureAt),
      pricePerSeat: String(item.pricePerSeat),
      seatsTotal: String(item.seatsTotal),
    });
    setSelectedStop(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toLocalDateTime(value) {
    const date = new Date(value);
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }

  function cancelEditing() {
    setEditingId(null);
    setJourney(emptyJourney());
    setSelectedStop(0);
  }

  async function submitJourney(event) {
    event.preventDefault();
    setErrorMessage("");
    setNotice("");
    const missingStop = journey.stops.findIndex(
      (stop) => !stop.name.trim() || !Number.isFinite(stop.latitude) || !Number.isFinite(stop.longitude),
    );
    if (missingStop !== -1) {
      setErrorMessage(`Enter a stop name and place stop ${missingStop + 1} on the map.`);
      setSelectedStop(missingStop);
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...journey,
        departureAt: new Date(journey.departureAt).toISOString(),
        pricePerSeat: Number(journey.pricePerSeat),
        seatsTotal: Number(journey.seatsTotal),
      };
      if (editingId) {
        await api.put(`/journeys/${editingId}`, payload);
        setNotice("Journey updated.");
      } else {
        await api.post("/journeys", payload);
        setNotice("Journey published.");
      }
      cancelEditing();
      await loadJourneys();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function cancelJourney(id) {
    if (!window.confirm("Cancel this journey? It will no longer be available to passengers.")) return;
    setErrorMessage("");
    setNotice("");
    try {
      await api.delete(`/journeys/${id}`);
      setNotice("Journey cancelled.");
      await loadJourneys();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  }

  return (
    <main className="journeys-page">
      <section className="journeys-heading">
        <div>
          <span className="eyebrow">Driver workspace</span>
          <h1>Your return journeys</h1>
          <p>Publish the route you're already taking and share your available seats.</p>
        </div>
        <Link className="journey-back-link" to="/profile">Profile</Link>
      </section>

      <div className="journey-layout">
        <section className="journey-form-panel" aria-labelledby="journey-form-title">
          <div className="panel-title-row">
            <div>
              <span className="section-kicker">{editingId ? "Update route details" : "Plan a return trip"}</span>
              <h2 id="journey-form-title">{editingId ? "Edit journey" : "New journey"}</h2>
            </div>
            {editingId && (
              <button type="button" className="text-button" onClick={cancelEditing}>
                Cancel edit
              </button>
            )}
          </div>

          <form className="form-stack journey-form" onSubmit={submitJourney}>
            <div className="route-stops">
              {journey.stops.map((stop, index) => (
                <div className="route-stop-row" key={`stop-${index}`}>
                  <button
                    type="button"
                    className={`stop-select ${selectedStop === index ? "is-active" : ""}`}
                    onClick={() => setSelectedStop(index)}
                    aria-label={`Select stop ${index + 1} to place on map`}
                    aria-pressed={selectedStop === index}
                  >
                    {index + 1}
                  </button>
                  <label className="form-field stop-name">
                    <span>{index === 0 ? "Starting point" : index === journey.stops.length - 1 ? "Destination" : `Stop ${index + 1}`}</span>
                    <input
                      value={stop.name}
                      onChange={(event) => updateStop(index, "name", event.target.value)}
                      minLength="2"
                      maxLength="100"
                      placeholder={index === 0 ? "e.g. Kochi" : index === journey.stops.length - 1 ? "e.g. Thrissur" : "Town or waypoint"}
                      required
                    />
                    {stop.latitude !== null && stop.longitude !== null && (
                      <small className="coordinate-note">
                        {stop.latitude.toFixed(4)}, {stop.longitude.toFixed(4)}
                      </small>
                    )}
                  </label>
                  {index > 0 && index < journey.stops.length - 1 && (
                    <button
                      type="button"
                      className="remove-stop"
                      aria-label={`Remove stop ${index + 1}`}
                      onClick={() => removeStop(index)}
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button type="button" className="text-button add-stop-button" onClick={addStop} disabled={journey.stops.length >= 25}>
              + Add an intermediate town
            </button>

            <JourneyMap
              stops={journey.stops}
              selectedStop={selectedStop}
              onChooseCoordinate={chooseCoordinate}
            />

            <div className="journey-detail-grid">
              <label className="form-field">
                <span>Departure date and time</span>
                <input
                  type="datetime-local"
                  name="departureAt"
                  value={journey.departureAt}
                  onChange={updateField}
                  min={toLocalDateTime(Date.now())}
                  required
                />
              </label>
              <label className="form-field">
                <span>Price per seat (INR)</span>
                <input
                  type="number"
                  name="pricePerSeat"
                  value={journey.pricePerSeat}
                  onChange={updateField}
                  min="1"
                  max="100000"
                  step="1"
                  required
                />
              </label>
              <label className="form-field">
                <span>Seats available</span>
                <input
                  type="number"
                  name="seatsTotal"
                  value={journey.seatsTotal}
                  onChange={updateField}
                  min="1"
                  max="8"
                  step="1"
                  required
                />
              </label>
            </div>

            {errorMessage && <p className="form-error" role="alert">{errorMessage}</p>}
            <button className="button button-primary form-submit journey-submit" disabled={saving}>
              {saving ? "Saving…" : editingId ? "Save journey changes" : "Publish journey"}
            </button>
          </form>
        </section>

        <section className="journey-list-panel" aria-labelledby="journey-list-title">
          <div className="panel-title-row">
            <div>
              <span className="section-kicker">Your schedule</span>
              <h2 id="journey-list-title">Published journeys</h2>
            </div>
            <span className="journey-count">{journeys.filter((item) => item.status === "open").length} open</span>
          </div>

          {notice && <p className="form-success" role="status">{notice}</p>}
          {loading ? (
            <p className="empty-journeys">Loading your journeys…</p>
          ) : journeys.length === 0 ? (
            <p className="empty-journeys">No journeys yet. Add your first return trip using the form.</p>
          ) : (
            <div className="journey-cards">
              {journeys.map((item) => (
                <article className={`journey-card ${item.status !== "open" ? "is-cancelled" : ""}`} key={item.id}>
                  <div className="journey-card-heading">
                    <span className={`status-pill status-${item.status}`}>{item.status}</span>
                    <span className="journey-date">{formatDeparture(item.departureAt)}</span>
                  </div>
                  <ol className="journey-card-stops">
                    {item.stops.map((stop, index) => (
                      <li key={`${stop.name}-${index}`} className={index === 0 ? "first-stop" : index === item.stops.length - 1 ? "last-stop" : ""}>
                        {stop.name}
                      </li>
                    ))}
                  </ol>
                  <JourneyMap stops={item.stops} routeCoordinates={item.route.coordinates} readOnly />
                  <div className="journey-card-summary">
                    <span><strong>₹{item.pricePerSeat}</strong> / seat</span>
                    <span>{item.seatsAvailable} of {item.seatsTotal} seats left</span>
                  </div>
                  {item.status === "open" && (
                    <div className="journey-card-actions">
                      <button type="button" className="text-button" onClick={() => startEditing(item)}>Edit</button>
                      <button type="button" className="text-button danger-button" onClick={() => cancelJourney(item.id)}>Cancel journey</button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
