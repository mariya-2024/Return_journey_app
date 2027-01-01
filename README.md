# Return Journey – Project Report

## 1. Introduction

The project I have chosen to develop is called **Return Journey**. The main idea behind this project is to make use of vehicles that travel back from a destination without carrying passengers.

For example, a person may travel from Palakkad to Kochi for some work and return to Palakkad with empty seats in their vehicle. At the same time, there may be other people looking for a ride along the same route. Through this application, drivers can share their return journey details, and passengers can find and request rides that match their travel requirements.

I felt this would be a useful idea because it can help drivers earn some extra money from their return trips while also helping passengers find more affordable travel options.

## 2. Main Objectives

While planning this project, I focused on the following objectives:

- To provide a platform where drivers can publish their return journeys.
- To help passengers find drivers travelling through their required route.
- To allow passengers to send booking requests to drivers.
- To allow drivers to accept or reject booking requests.
- To display available seats and the price per seat.
- To make the booking process simple and easy to understand.
- To provide basic location-sharing functionality for confirmed bookings.

## 3. Features Planned for the Application

I divided the application into two main sections: the passenger side and the driver side.

### Passenger Side

A passenger should be able to register or log in and enter their pickup location and destination. Based on these details, the application should display drivers whose routes match the passenger's travel requirements.

The passenger can view the available seats, price per seat and journey details. They can then send a booking request to the driver.

### Driver Side

Drivers should be able to create an account and add their vehicle details. They can publish their return journeys by entering the starting point, destination, date, time, available seats and price.

Drivers should also be able to view the booking requests received from passengers and accept or reject them.

### Route Matching

One important thing I considered while planning this application was that simply having the same starting point and destination is not enough.

For example, if a driver is travelling from Palakkad to Kochi, a passenger travelling from Thrissur to Aluva should also be able to find that journey.

However, the pickup location must come before the drop location in the driver's route. This is important because the passenger should be travelling in the same direction as the driver.

### Booking and Location Sharing

I planned the booking system in such a way that a seat is reserved only after the driver accepts the passenger's request.

I also considered adding location sharing so that passengers with confirmed bookings can access the driver's location. In the initial version, this is intended to be basic location sharing rather than continuous live tracking.

## 4. Technologies Used

The application is planned using the MERN stack.

- **MongoDB:** Used to store user details, journey information and booking details.
- **Express.js:** Used to create the backend APIs and handle requests.
- **React.js:** Used to develop the frontend and different pages of the application.
- **Node.js:** Used to run the backend server.
- **Vite:** Used for setting up and running the React frontend.
- **Mongoose:** Used to interact with MongoDB.
- **CSS:** Used for designing and styling the application.

Other libraries and tools are also used for functionalities such as routing, form validation and API communication, depending on the implemented modules.

## 5. Application Architecture

I understood the working of the application as three main parts.

**Frontend:** This is the part that users interact with. It contains the landing page, login and registration pages, passenger dashboard, driver dashboard and journey-related pages.

**Backend:** The backend receives requests from the frontend, processes the information and performs the required operations. For example, when a passenger searches for a journey, the backend checks the available journeys and returns matching results.

**Database:** MongoDB is used to store the information required by the application, such as user accounts, vehicle details, journeys and bookings.

The general flow is:

1. The user interacts with the React frontend.
2. The frontend sends a request to the Express backend.
3. The backend performs the required validation and processing.
4. MongoDB is accessed whenever data needs to be stored or retrieved.
5. The backend sends the result back to the frontend.

## 6. Installation and Execution

The project requires Node.js and npm to be installed. MongoDB Atlas is used for the database.

The following commands are used to install and run the project from the root folder:

```bash
npm install
npm run dev
```

The frontend and backend can also be started separately using their respective development commands.

The backend requires environment variables to connect to MongoDB and configure the server. These values are maintained in the `server/.env` file.

The MongoDB connection string and other secret values should be added locally and should not be uploaded to the public GitHub repository.

## 7. Testing and Observations

During development, I tested the application and observed a few issues that needed to be corrected.

One issue I came across was related to password validation in the authentication module. The validation schema was using a method in an incorrect order, which caused some of the tests to fail. I identified the issue and worked on correcting the validation logic.

I also faced problems while connecting the backend to MongoDB Atlas. Initially, I encountered an authentication error, and later I encountered a DNS resolution error. From this, I understood that database connection problems can occur because of incorrect credentials or an incorrect connection hostname.

Another issue I observed was that the frontend could not communicate properly with the backend when the backend connection was interrupted. This resulted in proxy errors while sending API requests.

These issues helped me understand that developing an application is not just about writing the code. Testing the connection between different parts and checking whether the data is handled correctly are also important.

**Testing status:** Some initial backend tests were executed. The first test run had 17 passing tests and 2 failing tests. Changes were made to the validation logic, but the final test results still need to be verified.

## 8. Code0 Usage Experience

I used Code0 during the development of this project. It helped me understand how to divide the application into different modules and plan the overall structure.

Some of the activities where I used Code0 were:

1. **Project planning:** I used it to understand how the MERN stack could be used for this application and how the frontend, backend and database could be organised.

2. **Project structure:** It helped in planning the folder structure and separating different parts of the application, such as authentication, journeys and bookings.

3. **Authentication:** I explored how registration, login, password validation and user roles could be handled.

4. **Journey and booking functionality:** I used it to understand how journey details could be stored and how passengers could find matching routes and send booking requests.

5. **Debugging and testing:** I used it to understand errors that appeared during testing and development. I also checked the generated code and tried to understand the reasons behind the errors instead of depending only on the suggested changes.

Overall, Code0 was useful during the initial development and helped me understand the structure of a full-stack application. However, I also realised that the code generated by an AI tool needs to be checked and tested. It is important to understand what the code is doing rather than simply using the generated output.

## 9. Limitations and Future Improvements

There are still some areas that can be improved in this project.

- The route-matching system can be improved to support more accurate route comparisons.
- Live location tracking can be added instead of basic location sharing.
- Payment integration can be included in the future.
- More security checks can be added to protect user information.
- Notifications can be added to inform users about booking updates.
- The application can be improved further for mobile devices.
- More testing is required to check different booking and journey scenarios.

## 10. Conclusion

Through this project, I got an opportunity to understand how a full-stack application can be developed using the MERN stack. I also understood how the frontend, backend and database communicate with each other.

One of the things I found interesting was the route-matching part because the application should not simply compare the starting point and destination. It should also consider the order of locations in the driver's journey.

I also understood the importance of validation, testing and debugging while developing an application. Although there are still features that need to be completed and tested, working on this project helped me gain a better understanding of how a real-world application is planned and developed.