// Odpal to LOKALNIE (nie na Vercelu!) żeby zalogować się przez SMS
// i zdobyć access_token + refresh_token.
//
// Wymagania:
//   npm install
//   npx playwright install chromium
//
// Użycie:
//   node scripts/login.js 600700800
//
// Po zalogowaniu tokeny wylądują w token.json (dodane do .gitignore,
// NIE wrzucaj tego pliku do repo!).

import { login } from "biedronka-client";
import * as fs from "node:fs";

const phoneNumber = process.argv[2];

if (!phoneNumber) {
  console.error("Użycie: node scripts/login.js <numer_telefonu>");
  console.error("Przykład: node scripts/login.js 600700800");
  process.exit(1);
}

const main = async () => {
  console.log(`Logowanie na numer ${phoneNumber}...`);
  console.log("Zaraz dostaniesz SMS z kodem - wpisz go w konsoli gdy zapyta.");

  const credentials = await login({
    phoneNumber,
    headless: false, // widzisz co się dzieje w przeglądarce
  });

  fs.writeFileSync(
    "./token.json",
    JSON.stringify(
      {
        access_token: credentials.access_token,
        refresh_token: credentials.refresh_token,
      },
      null,
      2
    )
  );

  console.log("\n✅ Zalogowano! Tokeny zapisane w token.json");
  console.log(
    "\nTeraz skopiuj zawartość token.json do zmiennych środowiskowych"
  );
  console.log("na Vercelu (BIEDRONKA_ACCESS_TOKEN / BIEDRONKA_REFRESH_TOKEN)");
  console.log("- NIE commituj token.json do repo!");
};

main().catch((err) => {
  console.error("❌ Błąd logowania:", err);
  process.exit(1);
});
