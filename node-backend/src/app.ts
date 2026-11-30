import express from "express";
import studentEventsRouter from "./routes/studentEvents.js";
import studentJournalRouter from "./routes/studentJournal.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
const port = 3001;

app.get("/realtime/api/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/internal", studentEventsRouter);
app.use("/realtime/api", studentJournalRouter);

app.use(errorHandler);

app.listen(port, "0.0.0.0", () => {
    console.log(`Node backend listening on port ${port}`);
});
