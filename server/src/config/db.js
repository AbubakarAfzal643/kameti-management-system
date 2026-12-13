import mongoose from "mongoose";

export async function connectDb(uri) {
  if (!uri || uri.includes("your_mongodb_atlas_connection_string")) {
    throw new Error(
      "MONGODB_URI is missing. Copy server/.env.example to server/.env and paste your Atlas connection string."
    );
  }
  mongoose.set("strictQuery", true);

  const authSourceUri =
    uri.startsWith("mongodb+srv://") && !/[?&]authSource=/.test(uri)
      ? `${uri}${uri.includes("?") ? "&" : "?"}authSource=admin`
      : uri;
  const dnsOverrides = process.env.MONGODB_DNS_OVERRIDES;
  if (!dnsOverrides) {
    await mongoose.connect(authSourceUri);
    return mongoose.connection;
  }

  const overrides = JSON.parse(dnsOverrides);
  const match = uri.match(/^mongodb\+srv:\/\/([^@]+@)?[^/]+(\/.*)$/);
  if (!match) throw new Error("MONGODB_DNS_OVERRIDES requires an mongodb+srv URI.");
  const hostnames = Object.keys(overrides);
  if (hostnames.length === 0) throw new Error("MONGODB_DNS_OVERRIDES must contain at least one hostname.");
  const connectionUri = `mongodb://${match[1] || ""}${hostnames.join(",")}${match[2]}${match[2].includes("?") ? "&" : "?"}tls=true&authSource=admin`;
  const lookup = (hostname, options, callback) => {
    const address = overrides[hostname];
    if (!address) return callback(new Error(`No DNS override configured for ${hostname}.`));
    if (options?.all) return callback(null, [{ address, family: 4 }]);
    callback(null, address, 4);
  };

  await mongoose.connect(connectionUri, {
    lookup,
    serverSelectionTimeoutMS: 30_000,
  });
  return mongoose.connection;
}
