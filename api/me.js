// Vercel serverless function: GET /api/me
// Zwraca dane użytkownika Biedronka. Token trzyma się TYLKO w env vars
// na Vercelu (BIEDRONKA_ACCESS_TOKEN / BIEDRONKA_REFRESH_TOKEN),
// nigdy w kodzie ani w repo.

import { createBiedronkaClient } from "biedronka-client";

export default async function handler(req, res) {
  // Prosta ochrona - dostęp tylko dla Ciebie, przez sekretny nagłówek
  const secret = req.headers["x-app-secret"];
  if (!process.env.APP_SECRET || secret !== process.env.APP_SECRET) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const accessToken = process.env.BIEDRONKA_ACCESS_TOKEN;
  const refreshToken = process.env.BIEDRONKA_REFRESH_TOKEN;

  if (!accessToken || !refreshToken) {
    res.status(500).json({
      error: "Brak tokenów - ustaw BIEDRONKA_ACCESS_TOKEN i BIEDRONKA_REFRESH_TOKEN w env vars na Vercelu",
    });
    return;
  }

  try {
    const client = createBiedronkaClient({
      accessToken,
      refreshToken,
      validateResponses: false,
    });

    const response = await client.users.me();

    if (!response.ok) {
      res.status(502).json({ error: "Biedronka API zwróciło błąd" });
      return;
    }

    res.status(200).json(response.data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Błąd serwera", details: String(err) });
  }
}
