import { createApp } from "./app.js";
import { connectToDatabase, disconnectFromDatabase } from "./config/database.js";
import { env } from "./config/env.js";

const app = createApp({
  clientOrigin: env.clientOrigin,
  jwtSecret: env.jwtSecret,
  cookieSecure: env.cookieSecure,
  routingBaseUrl: env.routingBaseUrl,
});

async function startServer() {
  await connectToDatabase(env.mongoUri);

  const server = app.listen(env.port, () => {
    console.log(`Return Journey API listening on port ${env.port}`);
  });

  let isShuttingDown = false;
  const shutdown = (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`${signal} received; closing the API server.`);
    server.close(async (error) => {
      try {
        await disconnectFromDatabase();
      } catch (disconnectError) {
        console.error("Failed to disconnect from MongoDB cleanly.", disconnectError);
        process.exitCode = 1;
      }

      if (error) {
        console.error("Failed to close the API server cleanly.", error);
        process.exitCode = 1;
      }
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

startServer().catch((error) => {
  console.error("Failed to start Return Journey API.", error);
  process.exitCode = 1;
});
