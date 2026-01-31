import express from "express";

import emailRoutes from "./routes/email.routes";

const app = express();

app.use(express.json());

// Register routes
app.use("/emails", emailRoutes);

app.get("/", (req, res) => {
  res.send("ReachInbox Email Scheduler API is running");
});

export default app;

