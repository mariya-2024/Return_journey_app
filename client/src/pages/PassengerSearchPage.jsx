import { useState } from "react";
import JourneyMap from "../components/JourneyMap.jsx";
import api from "../services/api.js";
import { Link } from "react-router-dom";

function localDateStart(date) {
  return new Date(`${date}T00:00`).toISOString();
}

function localDateEnd(date) {
  const end = new Date(`${date}T00:00`);
  end.setDate(end.getDate() + 1);
  return end.toISOString();
}

function todayAsLocalDateInput() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function formatDeparture(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function PassengerSearchPage() {
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [journeys, setJourneys] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [activeOfferJourneyId, setActiveOfferJourneyId] = useState(null);
  const [offerAmount, setOfferAmount] = useState("");
  const [requestStatuses, setRequestStatuses] = useState({});
  const [requestErrors, setRequestErrors] = useState({});

  async function sendBookingRequest(event, journey) {
    event.preventDefault();
    setRequestErrors((current) => ({ ...current, [journey.id]: "" }));
    try {
      await api.post("/bookings", {
        journeyId: journey.id,
        pickup: journey.pickup,
        drop: journey.drop,
        offerAmount: Number(offerAmount),
      });
      setRequestStatuses((current) => ({ ...current, [journey.id]: "pending" }));
      setActiveOfferJourneyId(null);
    } catch (error) {
      setRequestErrors((current) => ({
        ...current,
        [journey.id]:
          error.response?.data?.error ?? "Couldn't send your request. Please try again.",
      }));
    }
  }

  async function searchJourneys(event) {
    event.preventDefault();
    setSearching(true);
    setSearched(false);
    setErrorMessage("");
    setJourneys([]);
    setHasMore(false);

    const params = new URLSearchParams({ pickup: pickup.trim(), drop: drop.trim() });
    if (departureDate) {
      params.set("departureAfter", localDateStart(departureDate));
      params.set("departureBefore", localDateEnd(departureDate));
    }

    try {
      const { data } = await api.get(`/journeys/search?${params.toString()}`);
      setJourneys(data.journeys);
      setHasMore(data.hasMore);
      setSearched(true);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.error ?? "We couldn't search journeys. Please try again.",
      );
    } finally {
      setSearching(false);
    }
  }

  return (
    <main className="passenger-search-page">
      <section className="search-intro">
        <span className="eyebrow">Passenger search</span>
        <h1>Find a ride going your way.</h1>
        <p>We only show journeys that pass your pickup before your destination.</p>
      </section>

      <form className="search-form" onSubmit={searchJourneys}>
        <label className="form-field">
          <span>Pickup town</span>
          <input
            value={pickup}
            onChange={(event) => setPickup(event.target.value)}
            placeholder="e.g. Aluva"
            minLength="2"
            maxLength="100"
            required
          />
        </label>
        <label className="form-field">
          <span>Destination town</span>
          <input
            value={drop}
            onChange={(event) => setDrop(event.target.value)}
            placeholder="e.g. Thrissur"
            minLength="2"
            maxLength="100"
            required
          />
        </label>
        <label className="form-field">
          <span>Departure date <small>(optional)</small></span>
          <input
            type="date"
            value={departureDate}
            min={todayAsLocalDateInput()}
            onChange={(event) => setDepartureDate(event.target.value)}
          />
        </label>
        <button className="button button-primary search-submit" disabled={searching}>
          {searching ? "Searching…" : "Search rides"}
        </button>
      </form>

      {errorMessage && <p className="form-error search-message" role="alert">{errorMessage}</p>}
      {searched && journeys.length === 0 && (
        <p className="empty-journeys search-message" role="status">
          No available journeys pass {pickup} before {drop}. Try another town pair or date.
        </p>
      )}
      {journeys.length > 0 && (
        <section className="search-results" aria-live="polite" aria-label="Matching journeys">
          <div className="search-results-heading">
            <h2>{journeys.length}{hasMore ? "+" : ""} matching {journeys.length === 1 ? "ride" : "rides"}</h2>
            <span>{pickup} <span aria-hidden="true">→</span> {drop}</span>
          </div>
          {hasMore && (
            <p className="search-result-limit" role="status">
              Showing the first 50 matches. Add a departure date to narrow your search.
            </p>
          )}
          <div className="search-result-list">
            {journeys.map((journey) => (
              <article className="search-result-card" key={journey.id}>
                <header className="result-card-heading">
                  <div>
                    <span className="section-kicker">Driver</span>
                    <h3>{journey.driver.name}</h3>
                    <p className="vehicle-detail">
                      {journey.driver.vehicleType || "Vehicle"}
                      {journey.driver.vehicleNumber ? ` · ${journey.driver.vehicleNumber}` : ""}
                    </p>
                  </div>
                  <span className="result-price">
                    <strong>₹{journey.pricePerSeat}</strong>
                    <small>per seat</small>
                  </span>
                </header>
                <div className="result-route-meta">
                  <span>{formatDeparture(journey.departureAt)}</span>
                  <span>{journey.seatsAvailable} {journey.seatsAvailable === 1 ? "seat" : "seats"} available</span>
                </div>
                <ol className="result-stops">
                  {journey.stops.map((stop, index) => (
                    <li
                      key={`${stop.name}-${index}`}
                      className={`${index === journey.pickupIndex ? "is-pickup" : ""} ${index === journey.dropIndex ? "is-drop" : ""}`}
                    >
                      {stop.name}
                      {index === journey.pickupIndex && <small>Your pickup</small>}
                      {index === journey.dropIndex && <small>Your destination</small>}
                    </li>
                  ))}
                </ol>
                <JourneyMap
                  stops={journey.stops}
                  routeCoordinates={journey.route.coordinates}
                  readOnly
                />
                {requestStatuses[journey.id] ? (
                  <p className="form-success request-sent">
                    Request sent — waiting for the driver.
                    {" "}<Link to="/passenger/bookings">View booking status</Link>
                  </p>
                ) : activeOfferJourneyId === journey.id ? (
                  <form
                    className="offer-form"
                    onSubmit={(event) => sendBookingRequest(event, journey)}
                  >
                    <label className="form-field">
                      <span>Your offer (INR)</span>
                      <input
                        type="number"
                        value={offerAmount}
                        onChange={(event) => setOfferAmount(event.target.value)}
                        min="1"
                        max="100000"
                        step="1"
                        required
                      />
                    </label>
                    {requestErrors[journey.id] && (
                      <p className="form-error" role="alert">{requestErrors[journey.id]}</p>
                    )}
                    <div className="offer-actions">
                      <button className="button button-primary" type="submit">Send booking request</button>
                      <button
                        className="text-button"
                        type="button"
                        onClick={() => setActiveOfferJourneyId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    className="button button-primary request-seat-button"
                    onClick={() => {
                      setActiveOfferJourneyId(journey.id);
                      setOfferAmount(String(journey.pricePerSeat));
                    }}
                  >
                    Make an offer & request a seat
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
