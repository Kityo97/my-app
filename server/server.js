const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const dotenv = require("dotenv");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 1234;
const uploadRoot = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadRoot)) {
  fs.mkdirSync(uploadRoot, { recursive: true });
}

const ensureAlbumFolder = (albumId) => {
  const albumPath = path.join(uploadRoot, albumId);
  if (!fs.existsSync(albumPath)) {
    fs.mkdirSync(albumPath, { recursive: true });
  }
  return albumPath;
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const albumId = req.body.caption || "local-demo";
    const albumPath = ensureAlbumFolder(albumId);
    cb(null, albumPath);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const sanitizedOriginalName = file.originalname.replace(/\s+/g, "-");
    cb(null, `${timestamp}-${sanitizedOriginalName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024, files: 20 },
});

app.use(express.json());
app.use("/uploads", express.static(uploadRoot));

app.get("/album/:id", async (req, res) => {
  const id = req.params.id || "local-demo";
  const albumPath = path.join(uploadRoot, id);

  const exists = fs.existsSync(albumPath);
  if (!exists) {
    return res.json(0);
  }

  const files = fs.readdirSync(albumPath).filter((file) => file !== ".gitkeep");
  return res.json(files.length > 0 ? 1 : 0);
});

app.post("/upload", upload.array("img"), async (req, res) => {
  const albumId = req.body.caption || "local-demo";
  console.log(`Saving files for album: ${albumId}`);

  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: "No files uploaded" });
  }

  res.json({ status: "success", albumId, files: req.files.map((f) => f.filename) });
});

app.post("/pagerender", async (req, res) => {
  const { id } = req.body;
  const albumId = id || "local-demo";
  const albumPath = path.join(uploadRoot, albumId);

  if (!fs.existsSync(albumPath)) {
    return res.json([]);
  }

  const files = fs
    .readdirSync(albumPath)
    .filter((file) => file !== ".gitkeep")
    .map((file) => `/uploads/${albumId}/${file}`);

  return res.json(files);
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ message: "File is too large" });
    }

    if (error.code === "LIMIT_FILE_COUNT") {
      return res.status(400).json({ message: "File limit reached" });
    }
  }

  console.error(error);
  return res.status(500).json({ message: "Unexpected error" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
