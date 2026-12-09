
import { MongoClient, ServerApiVersion } from "mongodb";
import { setServers } from "node:dns";


const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "billing_app";

let clientPromise: Promise<MongoClient> | undefined;

const mongoGlobal = globalThis as typeof globalThis & {
  _mongoClientPromise?: Promise<MongoClient>;
};

function connectMongo(client: MongoClient): Promise<MongoClient> {
  console.log("[MongoDB] Starting connection...");

  return client.connect()
    .then((connectedClient) => {
      console.log("[MongoDB] Connection successful!");
      console.log("[MongoDB] Database selected:", dbName);
      return connectedClient;
    })
    .catch((error: unknown) => {
      console.error("========== MONGODB CONNECTION ERROR ==========");

      if (error instanceof Error) {
        console.error("Error name:", error.name);
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      } else {
        console.error("Unknown error:", error);
      }

      console.error("===============================================");

      throw error;
    });
}

if (uri) {
  if (process.env.NODE_ENV === "development") {
    if (mongoGlobal._mongoClientPromise) {
      clientPromise = mongoGlobal._mongoClientPromise;
    } else {
      const client = new MongoClient(uri, {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true,
        },
      });

      clientPromise = connectMongo(client);
      mongoGlobal._mongoClientPromise = clientPromise;
    }
  } else {
    const client = new MongoClient(uri);
    clientPromise = connectMongo(client);
  }
}

export async function getDb() {
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!clientPromise) {
    throw new Error("MongoDB client is not initialized");
  }

  const connectedClient = await clientPromise;

  return connectedClient.db(dbName);
}
