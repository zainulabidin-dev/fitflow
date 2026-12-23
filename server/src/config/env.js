import "dotenv/config";

export const config = {
  port: Number(process.env.PORT || 4100),
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:5173")
    .split(",").map((s) => s.trim()).filter(Boolean),
  mongoUri: process.env.MONGODB_URI || "",
};
