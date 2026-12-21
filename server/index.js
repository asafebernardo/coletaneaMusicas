import "dotenv/config";
import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import {
  createSong,
  createCategory,
  deleteSong,
  getSong,
  listSongs,
  listCategories,
  listProjectionImages,
  saveProjectionImage,
  streamAudioFile,
  streamCoverFile,
  streamProjectionImage,
  updateSong,
} from "./songs-store.js";
import { readSongThemesData, writeSongThemesData } from "./themes-store.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const distDir = path.join(root, "dist");
const port = Number(process.env.PORT || 3002);
const isProduction = process.env.NODE_ENV === "production";

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "50mb" }));

function sendResult(res, result, successStatus = 200) {
  if (result?.error === "nao_encontrada") {
    res.status(404).json({ error: result.error });
    return;
  }
  if (result?.error) {
    const status = result.error === "numero_em_uso" ? 409 : 400;
    res.status(status).json({ error: result.error });
    return;
  }
  res.status(successStatus).json(result.song ?? result);
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "coletanea-louvor" });
});

app.get("/api/categories", async (_req, res, next) => {
  try {
    res.json(await listCategories());
  } catch (error) {
    next(error);
  }
});

app.post("/api/categories", async (req, res, next) => {
  try {
    sendResult(res, await createCategory(req.body), 201);
  } catch (error) {
    next(error);
  }
});

app.get("/api/audios/:filename", async (req, res, next) => {
  try {
    await streamAudioFile(req.params.filename, req, res);
  } catch (error) {
    next(error);
  }
});

app.get("/data/audios/:filename", async (req, res, next) => {
  try {
    await streamAudioFile(req.params.filename, req, res);
  } catch (error) {
    next(error);
  }
});

app.get("/data/capas/:filename", async (req, res, next) => {
  try {
    await streamCoverFile(req.params.filename, req, res);
  } catch (error) {
    next(error);
  }
});

app.get("/data/projecoes/:filename", async (req, res, next) => {
  try {
    await streamProjectionImage(req.params.filename, req, res);
  } catch (error) {
    next(error);
  }
});

app.get("/api/projection-images", async (_req, res, next) => {
  try {
    res.json(await listProjectionImages());
  } catch (error) {
    next(error);
  }
});

app.post("/api/projection-images", async (req, res, next) => {
  try {
    const result = await saveProjectionImage(req.body);
    if (result?.error) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

app.get("/api/songs", async (_req, res, next) => {
  try {
    res.json(await listSongs());
  } catch (error) {
    next(error);
  }
});

app.get("/api/songs/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id_invalido" });
      return;
    }
    const song = await getSong(id);
    if (!song) {
      res.status(404).json({ error: "nao_encontrada" });
      return;
    }
    res.json(song);
  } catch (error) {
    next(error);
  }
});

app.post("/api/songs", async (req, res, next) => {
  try {
    sendResult(res, await createSong(req.body), 201);
  } catch (error) {
    next(error);
  }
});

app.put("/api/songs/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id_invalido" });
      return;
    }
    sendResult(res, await updateSong(id, req.body));
  } catch (error) {
    next(error);
  }
});

app.delete("/api/songs/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id_invalido" });
      return;
    }
    const result = await deleteSong(id);
    if (result.error) {
      sendResult(res, result);
      return;
    }
      res.status(204).end();
    } catch (error) {
      res.status(500).json({ error: "erro_interno" });
    }
  });

app.get("/api/themes", async (_req, res) => {
  try {
    res.json(await readSongThemesData());
  } catch (error) {
    res.status(500).json({ error: "erro_interno" });
  }
});

app.put("/api/themes", async (req, res) => {
  try {
    res.json(await writeSongThemesData(req.body || []));
  } catch (error) {
    res.status(400).json({ error: error.message || "erro_interno" });
  }
});

if (isProduction) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (req.path.startsWith("/api")) return next();
    res.sendFile(path.join(distDir, "index.html"), (error) => {
      if (error) next(error);
    });
  });
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "erro_interno" });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Coletânea API em http://127.0.0.1:${port}`);
});
