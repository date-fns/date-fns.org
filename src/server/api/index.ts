import cors from "cors";
import express from "express";
import { requestGraphQL } from "~/utils/request";
import { sponsorsQuery } from "./sponsorsQuery";

const SPONSORS_URL = "https://api.opencollective.com/graphql/v2";
const ONE_HOUR = 60 * 60;

export const api = express();

api.get("/api/sponsors", cors(), async (req, res) => {
  const { age } = req.query;
  try {
    const json = await requestGraphQL(SPONSORS_URL, sponsorsQuery);
    if (!Array.isArray(json?.data?.account?.orders?.nodes)) {
      throw new Error(json?.errors?.[0]?.message ?? "Missing sponsor orders");
    }
    res
      .header(
        "cache-control",
        `public, max-age=${(typeof age === "string" && age) || ONE_HOUR}`,
      )
      .send(json);
  } catch (error) {
    console.error("Failed to fetch Open Collective sponsors:", error);
    res.status(502).set("Cache-Control", "no-store").json({
      error: "Could not load sponsors",
    });
  }
});
