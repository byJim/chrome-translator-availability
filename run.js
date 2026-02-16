const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const CHROME_PATH = "/usr/bin/google-chrome";
const LANGUAGES_FILE = "languages.json";
const BLANK_PAGE = "blank.html";
const OUTPUT_PATH = "/out/results.json";
const DOWNLOADABLE = "downloadable";

function loadLanguages() {
  const filePath = path.join(__dirname, LANGUAGES_FILE);
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}

function launchBrowser() {
  return puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--enable-features=TranslationAPI",
    ],
  });
}

async function checkTranslationAvailability(page, languages) {
  const htmlPath = path.join(__dirname, BLANK_PAGE);
  await page.goto(`file://${htmlPath}`, { waitUntil: "domcontentloaded" });

  return page.evaluate(async (langs) => {
    const results = {};

    for (const source of langs) {
      for (const target of langs) {
        if (source === target) continue;

        const key = `${source} → ${target}`;
        try {
          const availability = await Translator.availability({
            sourceLanguage: source,
            targetLanguage: target,
          });

          if (availability === "downloadable") {
            results[key] = "downloadable";
          }
        } catch (e) {
          results[key] = `Error: ${e.message}`;
        }
      }
    }

    return results;
  }, languages);
}

function groupBySourceLanguage(translationResults) {
  const grouped = {};

  for (const [key, value] of Object.entries(translationResults)) {
    if (value !== DOWNLOADABLE) continue;

    const [source, target] = key.split(" → ");
    const baseSource = source.split("-")[0];
    const baseTarget = target.split("-")[0];

    if (baseSource === baseTarget) continue;

    if (!grouped[baseSource]) grouped[baseSource] = new Set();
    grouped[baseSource].add(target);
  }

  const output = {};
  for (const [source, targets] of Object.entries(grouped)) {
    output[source] = [...targets].sort();
  }

  return output;
}

async function main() {
  const languages = loadLanguages();
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();
    const translationResults = await checkTranslationAvailability(
      page,
      languages,
    );
    const grouped = groupBySourceLanguage(translationResults);

    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(grouped, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
