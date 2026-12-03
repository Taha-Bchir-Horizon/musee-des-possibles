import mongoose from "mongoose";
import app from "./app.js";
import { env } from "./config/env.js";

async function startServer() {
  await mongoose.connect(env.MONGODB_URI);
  const server = app.listen(env.PORT, () => {
    console.info(`API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = (signal: NodeJS.Signals) => {
    console.info(`Received ${signal}; shutting down`);
    server.close((error) => {
      if (error) {
        console.error("Error closing HTTP server", error);
        process.exitCode = 1;
      }

      void mongoose.disconnect().catch((disconnectError: unknown) => {
        console.error("Error disconnecting from MongoDB", disconnectError);
        process.exitCode = 1;
      });
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

startServer().catch((error: unknown) => {
  console.error("Unable to start API server", error);
  process.exitCode = 1;
});
