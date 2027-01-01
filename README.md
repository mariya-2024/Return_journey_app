# Return Journey

A website that connects drivers on their return trip with passengers travelling along the same route. This is a prototype for demonstration.

## Project idea

Return Journey matches a vehicle that is already going back with people or goods going the same way. The driver earns on a leg that would otherwise be empty, and the passenger pays less than a normal fare.

## Problem

- Taxis, autos and goods vehicles often return empty after dropping passengers or cargo far away.
- The pitch states that over 35% of commercial return miles earn nothing. Add a source before presenting this figure.
- Existing ride apps are described in the pitch as charging two-way fares, with no en-route matching for returning vehicles.

## Requested features

1. The app name appears first, then a choice of passenger or driver.
2. Drivers upload a return journey: start place, start time, destination, route on a map with main places, and amount wanted.
3. Drivers view booking requests and booked journeys, and keep a profile.
4. Passengers enter from and to, then see drivers on that route and their rates.
5. Passengers choose a driver, offer an amount, book and can send their location.
6. A booking is confirmed only when the driver accepts.
7. The driver's location is visible only to a passenger with a confirmed booking.
8. A driver can be booked only if the passenger's pickup is on the driver's route.

The request began as a mobile app and later changed to a website with a blue and white design.

## Current features

**Passenger**

- Choose pickup and drop points
- See drivers whose route passes the pickup before the drop, with their amount and free seats
- Offer an amount and send a booking request
- Optionally attach current location
- Check booking status. Driver details and last shared location appear only once the booking is confirmed

**Driver**

- Upload a return journey: start, destination, date and time, amount per seat, free seats
- See the towns along the route on a map
- Accept or decline booking requests
- Share current location with confirmed passengers
- Remove journeys and edit the driver profile (name, phone, vehicle type, vehicle number)

## How it works

1. The driver uploads a return journey.
2. The passenger searches by pickup and drop, then sends a request.
3. The driver accepts or declines.
4. On acceptance, the booking is confirmed and one seat is reserved.
5. The driver shares their location, which the passenger opens in Google Maps.

## Running it

- **Locally:** open `index.html` in Chrome with an internet connection.
- **Online:** put `index.html` in a folder and drag the folder onto [https://app.netlify.com/drop](https://app.netlify.com/drop). Location sharing needs HTTPS or a browser that allows it for local files.

## Technology

| Part        | Used                                                    |
| ----------- | ------------------------------------------------------- |
| Interface   | HTML, CSS, JavaScript (single file)                     |
| Map library | Leaflet 1.9.4 (built into the file)                     |
| Map tiles   | Esri World Street Map                                   |
| Road path   | OSRM public demo server (straight lines if unavailable) |
| Storage     | Browser localStorage                                    |
| Location    | Browser Geolocation API                                 |

## Route coverage

Palakkad, Vadakkencherry, Thrissur, Ollur, Puthukad, Kodakara, Chalakudy, Koratty, Angamaly, Aluva and Kochi. To add towns, edit the `P` list in `index.html`. Keep it in route order, because matching depends on it.

## Testing

An automated browser test covered journey upload, booking request, acceptance and location sharing. The street map background and road path still need checking on a device with normal internet access.

## Limitations

- Data stays in one browser, so two phones cannot book with each other.
- No login, identity check (KYC) or payments.
- Location is a one-time snapshot, not live tracking.
- One seat per booking. Goods booking is not handled separately.
- The listed starting journey is sample data.

## Future work

- Online database and user accounts, so bookings work across devices
- Driver verification
- Live location tracking and notifications
- Online payment and ratings
- Cargo booking and more routes
- Malayalam language option

## Suggested improvements

**First priority**

- Online database and phone OTP login, so two phones can book each other and location stays private to the confirmed passenger.
- Driver document checks (licence, registration, permit, insurance), reviewed before the driver can post.
- SOS button, trip sharing with family, and driver and passenger ratings.

**Next**

- Notifications for new requests and acceptances.
- Live tracking during a confirmed trip, with an ETA.
- Any place as pickup or drop, matched by distance from the road route.
- Fare suggestion based on distance, and a fixed cancellation rule.
- UPI payment and separate cargo booking with weight and size.
- Malayalam and Tamil.

**Check before launch:** vehicle permit rules for shared rides and carrying goods in Kerala and Tamil Nadu.
