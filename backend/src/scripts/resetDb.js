require("dotenv").config();
const mongoose = require("mongoose");

async function resetDb() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  const collections = await mongoose.connection.db.listCollections().toArray();
  for (const col of collections) {
    await mongoose.connection.db.dropCollection(col.name);
    console.log(`Dropped: ${col.name}`);
  }

  console.log("Database reset complete. You can now re-list properties on the fresh chain.");
  process.exit(0);
}

resetDb().catch((err) => {
  console.error(err);
  process.exit(1);
});
