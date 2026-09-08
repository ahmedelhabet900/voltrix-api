import "dotenv/config";

import dns from "node:dns";
dns.setServers(["1.1.1.1", "8.8.8.8"]);

import express from "express";
import { bootstrap } from "./src/app.controller.js";

const app = express();
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await bootstrap(express, app);
    app.listen(PORT, () => {
      console.log(`Example app listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();