const express = require("express");
const multer = require("multer");
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.static("public"));

const upload = multer({ dest: "uploads/" });

app.post("/optimize", upload.single("file"), async (req, res) => {
  const file = req.file;

  if (!file) {
    return res.status(400).send("No file uploaded");
  }

  const ext = path.extname(file.originalname).toLowerCase();
  const inputPath = file.path;
  const outputPath = path.join("optimized", file.originalname);
  const targetSizeKB = parseInt(req.body.targetSize);

  try {
    // Only allow JPG/JPEG for target compression
    if (![".jpg", ".jpeg"].includes(ext)) {
      return res.status(400).send("Only JPG/JPEG supported for target compression.");
    }

    if (!targetSizeKB || targetSizeKB <= 0) {
      return res.status(400).send("Invalid target size.");
    }

    let quality = 90;
    let outputBuffer;

    while (quality >= 10) {
      outputBuffer = await sharp(inputPath)
        .jpeg({ quality })
        .toBuffer();

      const sizeKB = outputBuffer.length / 1024;

      if (sizeKB <= targetSizeKB) break;

      quality -= 5;
    }

    fs.writeFileSync(outputPath, outputBuffer);

    res.download(outputPath, () => {
      fs.unlinkSync(inputPath);
      fs.unlinkSync(outputPath);
    });

  } catch (err) {
    res.status(500).send("Compression failed");
  }
});

app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
