const express = require("express");
const { getDB } = require("../db");

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const database = getDB();
    const collection = database.collection("bathrooms");
    const bathrooms = await collection
      .find({}, { projection: { _id: 0 } })
      .sort({ bathroomId: 1 })
      .toArray();

    res.json(bathrooms);
  } catch {
    res.status(500).json({ error: "Could not load restrooms." });
  }
});

const allowedTags = [
  "Old",
  "Modern",
  "Clean",
  "Accessible",
  "Urinals",
  "Stalls"
];

function getReviewError(rating, tags) {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "Choose a whole-number rating from 1 to 5.";
  }

  if (!Array.isArray(tags) || tags.length > allowedTags.length) {
    return "Invalid review tags.";
  }

  const selectedTags = [];

  for (const tag of tags) {
    if (!allowedTags.includes(tag) || selectedTags.includes(tag)) {
      return "Invalid review tags.";
    }

    selectedTags.push(tag);
  }

  return "";
}

router.post("/", async (req, res) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    return res.status(400).json({ error: "Invalid restroom details." });
  }

  let bathroomName = "";
  if (typeof req.body.bathroomName === "string") {
    bathroomName = req.body.bathroomName.trim();
  }

  if (bathroomName.length === 0 || bathroomName.length > 100) {
    return res.status(400).json({
      error: "Enter a restroom name of 1 to 100 characters."
    });
  }

  let address = "";
  if (req.body.address !== undefined) {
    if (typeof req.body.address !== "string") {
      return res.status(400).json({ error: "The address must be text." });
    }

    address = req.body.address.trim();
    if (address.length > 250) {
      return res.status(400).json({
        error: "The address must be 250 characters or fewer."
      });
    }
  }

  const latitude = req.body.latitude;
  const longitude = req.body.longitude;

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    return res.status(400).json({ error: "Invalid latitude." });
  }

  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    return res.status(400).json({ error: "Invalid longitude." });
  }

  const reviews = [];
  const submittedReview = req.body.review;

  if (submittedReview !== undefined) {
    if (
      !submittedReview ||
      typeof submittedReview !== "object" ||
      Array.isArray(submittedReview)
    ) {
      return res.status(400).json({ error: "Invalid review." });
    }

    let tags = [];
    if (submittedReview.tags !== undefined) {
      tags = submittedReview.tags;
    }

    const reviewError = getReviewError(submittedReview.rating, tags);
    if (reviewError) {
      return res.status(400).json({ error: reviewError });
    }

    reviews.push({
      rating: submittedReview.rating,
      tags: tags,
      createdAt: new Date()
    });
  }

  try {
    const database = getDB();
    const counter = await database.collection("counters").findOneAndUpdate(
      { _id: "bathroomId" },
      { $inc: { value: 1 } },
      { returnDocument: "after" }
    );

    if (!counter || !Number.isSafeInteger(counter.value) || counter.value < 1) {
      throw new Error("Could not generate a restroom ID.");
    }

    const bathroom = {
      bathroomId: counter.value,
      bathroomName: bathroomName,
      latitude: latitude,
      longitude: longitude,
      address: address,
      description: "",
      tags: [],
      reviews: reviews,
      createdAt: new Date()
    };

    await database.collection("bathrooms").insertOne(bathroom);
    // MongoDB adds _id to this object; keep the response consistent with GET.
    delete bathroom._id;

    return res.status(201).json(bathroom);
  } catch {
    return res.status(500).json({
      error: "Could not save your location. Please try again."
    });
  }
});

router.post("/:bathroomId/reviews", async (req, res) => {
  const bathroomId = Number(req.params.bathroomId);
  let rating;
  let tags;

  if (req.body) {
    rating = req.body.rating;
    tags = req.body.tags;
  }

  if (!Number.isSafeInteger(bathroomId) || bathroomId < 1) {
    return res.status(400).json({ error: "Invalid restroom ID." });
  }

  const reviewError = getReviewError(rating, tags);
  if (reviewError) {
    return res.status(400).json({ error: reviewError });
  }

  const review = {
    rating: rating,
    tags: tags,
    createdAt: new Date()
  };

  try {
    const database = getDB();
    const collection = database.collection("bathrooms");

    const bathroom = await collection.findOneAndUpdate(
      { bathroomId: bathroomId },
      { $push: { reviews: review } },
      {
        returnDocument: "after",
        projection: { _id: 0 }
      }
    );

    if (!bathroom) {
      return res.status(404).json({ error: "Restroom not found." });
    }

    return res.status(201).json(bathroom);
  } catch {
    return res.status(500).json({
      error: "Could not save your review. Please try again."
    });
  }
});


// UPDATE a restroom
router.patch("/:bathroomId", async (req, res) => {
    const bathroomId = Number(req.params.bathroomId);
    const { bathroomName, address } = req.body || {};

    if (!Number.isSafeInteger(bathroomId) || bathroomId < 1) {
        return res.status(400).json({ error: "Invalid restroom ID." });
    }

    if (
        typeof bathroomName !== "string" ||
        !bathroomName.trim() ||
        bathroomName.trim().length > 100
    ) {
        return res.status(400).json({
            error: "Invalid restroom name."
        });
    }

    if (typeof address !== "string" || address.trim().length > 250) {
        return res.status(400).json({
            error: "Invalid address."
        });
    }

    try {
        const database = getDB();

        const bathroom = await database
            .collection("bathrooms")
            .findOneAndUpdate(
                { bathroomId: bathroomId },
                {
                    $set: {
                        bathroomName: bathroomName.trim(),
                        address: address.trim()
                    }
                },
                {
                    returnDocument: "after",
                    projection: { _id: 0 }
                }
            );

        if (!bathroom) {
            return res.status(404).json({
                error: "Restroom not found."
            });
        }

        res.json(bathroom);
    } catch {
        res.status(500).json({
            error: "Could not update restroom."
        });
    }
});

// DELETE a restroom
router.delete("/:bathroomId", async (req, res) => {
    const bathroomId = Number(req.params.bathroomId);

    if (!Number.isSafeInteger(bathroomId) || bathroomId < 1) {
        return res.status(400).json({ error: "Invalid restroom ID." });
    }

    try {
        const database = getDB();

        const result = await database
            .collection("bathrooms")
            .deleteOne({ bathroomId: bathroomId });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                error: "Restroom not found."
            });
        }

        res.json({ message: "Restroom deleted successfully." });
    } catch {
        res.status(500).json({
            error: "Could not delete restroom."
        });
    }
});


module.exports = router;
