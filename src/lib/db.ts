
import { MongoClient, ServerApiVersion } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "BillingApp";

const mongoGlobal = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

function createMongoClient(): Promise<MongoClient> {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  const client = new MongoClient(uri, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
  });

  console.log("[MongoDB] Initializing connection");

  return client.connect()
    .then((connectedClient) => {
      console.log("[MongoDB] Connected successfully");
      return connectedClient;
    })
    .catch((error: unknown) => {
      console.error("[MongoDB] Connection failed:", error);
      throw error;
    });
}

function getClientPromise(): Promise<MongoClient> {
  if (!mongoGlobal._mongoClientPromise) {
    mongoGlobal._mongoClientPromise = createMongoClient();
  }

  return mongoGlobal._mongoClientPromise;
}

export async function getDb() {
  const client = await getClientPromise();
  return client.db(dbName);
}
