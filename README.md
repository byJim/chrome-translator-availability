# Chrome Translator API Language Check

Checks language availability for Chrome's built-in [Translator API](https://developer.chrome.com/docs/ai/translator-api), running inside a Docker environment.

## Description

Generates a JSON file (`out/results.json`) with available translation languages grouped by source language, using the following format:

```json
"en": [ "ar", "bg", "de", "de-AT", "es", "es-MX", "fr", "ja" ... ],
```

Only language pairs with `"downloadable"` availability are included (Chrome can download the translation model according to the [available documentation](https://webmachinelearning.github.io/translation-api/)).

The idea was taken from this [issue](https://github.com/webmachinelearning/translation-api/issues/68#issuecomment-3792849883).

## Build and Run

### Linux
```bash
docker build -t language-validation .
```

```bash
docker run --rm -v "$(pwd)/out:/out" language-validation
```

### macOS Silicon

```bash
docker build --platform linux/amd64 -t language-validation .
```

```bash
docker run --rm --platform linux/amd64 -v "$(pwd)/out:/out" language-validation
```

Output is saved to the `out` directory in the project.

## Project Structure

```
├── Dockerfile        # Docker image
├── run.js            # Main script
├── blank.html        # Minimal page to load the Translator API in Chrome
├── out/results.json  # Output file with results
├── languages.json    # Languages to check availability against the Translator API
└── README.md
```
