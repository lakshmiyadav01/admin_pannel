import mongoose from "mongoose";
import dotenv from "dotenv";
import fs from "fs";
dotenv.config();

let output = "";
const log = (msg = "") => { output += msg + "\n"; console.log(msg); };

try {
  await mongoose.connect(process.env.MONGO_URI);
  const db = mongoose.connection.db;
  const dbName = db.databaseName;

  log(`DB: ${dbName}`);
  
  const collections = await db.listCollections().toArray();
  log(`Collections: ${collections.map(c => c.name).join(", ")}`);

  for (const col of collections) {
    const collection = db.collection(col.name);
    const count = await collection.countDocuments();
    const sample = await collection.findOne();

    log(`\n--- ${col.name} (${count} docs) ---`);
    if (sample) {
      log(`Fields: ${Object.keys(sample).join(", ")}`);
      log(JSON.stringify(sample, null, 2));
    }
  }

  fs.writeFileSync("diagnostic_output.txt", output);
  log("\nSaved to diagnostic_output.txt");
} catch (err) {
  log(`ERROR: ${err.message}`);
}
process.exit(0);
