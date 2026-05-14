import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, "db.json");

// Ensure db.json exists
if (!fs.existsSync(DB_PATH)) {
  fs.writeFileSync(DB_PATH, JSON.stringify({ records: [] }, null, 2));
}

app.use(express.json());

// API Routes
app.get("/api/records", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    res.json(data.records || []);
  } catch (error) {
    res.status(500).json({ error: "Failed to read database" });
  }
});

app.post("/api/records", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    const newRecord = {
      ...req.body,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    if (!data.records) data.records = [];
    data.records.push(newRecord);
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    res.status(201).json(newRecord);
  } catch (error) {
    res.status(500).json({ error: "Failed to save record" });
  }
});

app.put("/api/records/:id", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    const index = data.records.findIndex((r) => r.id === req.params.id);
    if (index !== -1) {
      data.records[index] = { ...data.records[index], ...req.body };
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
      res.json(data.records[index]);
    } else {
      res.status(404).send("Record not found");
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to update record" });
  }
});

app.delete("/api/records/:id", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    data.records = data.records.filter((r) => r.id !== req.params.id);
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Failed to delete record" });
  }
});

app.post("/api/records/:id/notes", (req, res) => {
  try {
    const data = JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
    const index = data.records.findIndex((r) => r.id === req.params.id);
    if (index !== -1) {
      if (!data.records[index].notes) data.records[index].notes = [];
      const newNote = {
        id: Date.now().toString(),
        text: req.body.text,
        createdAt: new Date().toISOString(),
      };
      data.records[index].notes.push(newNote);
      fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
      res.status(201).json(newNote);
    } else {
      res.status(404).send("Record not found");
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to add note" });
  }
});

async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

start();
