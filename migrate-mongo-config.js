import dotenv from "dotenv";

dotenv.config();

export default {
  mongodb: {
    url: process.env.MONGO_URI,
    databaseName: "fitness",
    options: {},
  },
  migrationsDir: "migrations",
  changelogCollectionName: "changelog",
  migrationFileExtension: ".js",
  moduleSystem: "esm",
};
