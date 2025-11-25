const express = require("express");
const path = require("path");
const fs = require("fs").promises;
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 8000;

const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const STATE_FILE = path.join(DATA_DIR, "state.json");

// CORS: dominio real
const ALLOWED_ORIGINS = [
  "https://artistasdeia.com",
  "https://www.artistasdeia.com",
  "http://localhost:8000"
];

app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
    return cb(new Error("CORS bloqueado para origen: " + origin));
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

app.use(express.json());
app.use(express.static(ROOT_DIR));

async function ensureStateFile() {
  try {
    await fs.access(STATE_FILE);
  } catch (e) {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const initial = {
      password: "Aneja",
      artists: [],
      ui: {
        lyricsPositions: {},
        artistWindows: {},
        slimWindows: {},
        topButtons: {}
      }
    };
    await fs.writeFile(STATE_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

async function loadState() {
  await ensureStateFile();
  const txt = await fs.readFile(STATE_FILE, "utf8");
  return JSON.parse(txt);
}

app.get("/api/state", async (req, res) => {
  try {
    const st = await loadState();
    res.json(st);
  } catch (e) {
    res.status(500).json({ error: "No se pudo leer el estado" });
  }
});

app.post("/api/state", async (req, res) => {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(STATE_FILE, JSON.stringify(req.body, null, 2), "utf8");
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "No se pudo guardar el estado" });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(ROOT_DIR, "Index.html"));
});

ensureStateFile().then(() => {
  app.listen(PORT, () => {
    console.log("API Artistas de IA activa en puerto " + PORT);
  });
});
