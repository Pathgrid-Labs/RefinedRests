const { MongoClient } = require("mongodb");

let database;

async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from server/.env");
  }

  const client = new MongoClient(process.env.MONGODB_URI);

  try {
    await client.connect();

    database = client.db(process.env.MONGODB_DB || "refinedrests");
    await database.command({ ping: 1 });

    const bathrooms = database.collection("bathrooms");
    await bathrooms.createIndex({ bathroomId: 1 }, { unique: true });

    const lastBathroom = await bathrooms.findOne({}, {
      sort: { bathroomId: -1 },
      projection: { _id: 0, bathroomId: 1 }
    });

    let highestBathroomId = 0;
    if (lastBathroom) {
      highestBathroomId = lastBathroom.bathroomId;
    }

    // Keep the counter at least as high as the existing IDs after a restart.
    await database.collection("counters").updateOne(
      { _id: "bathroomId" },
      { $max: { value: highestBathroomId } },
      { upsert: true }
    );

    console.log("Connected to MongoDB");
  } catch (error) {
    await client.close();
    throw error;
  }
}

function getDB() {
  if (!database) {
    throw new Error("Database is not connected");
  }

  return database;
}

module.exports = { connectDB, getDB };
