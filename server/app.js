
require("dotenv").config();

const express = require("express");
const path = require("path");
const { connectDB } = require("./db");

const app = express();
const bathroomRoutes = require("./routes/bathrooms");

const frontendPath = path.join(__dirname, "..");

app.use(express.json());

app.use("/api/bathrooms", bathroomRoutes);

// Serve frontend folders
app.use("/css", express.static(path.join(frontendPath, "css")));
app.use("/js", express.static(path.join(frontendPath, "js")));
app.use("/images", express.static(path.join(frontendPath, "images")));

// Serve HTML pages
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "home.html"));
});

app.get("/home.html", (req, res) => {
  res.sendFile(path.join(frontendPath, "home.html"));
});

app.get("/about.html", (req, res) => {
  res.sendFile(path.join(frontendPath, "about.html"));
});

// Google Maps configuration
app.get("/config.local.js", (req, res) => {
  res.sendFile(path.join(frontendPath, "config.local.js"));
});

// Start server and connect to MongoDB
async function startServer() {
  try {
    await connectDB();

    const port = process.env.PORT || 3001;

    app.listen(port, "0.0.0.0", () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exitCode = 1;
  }
}

startServer();
