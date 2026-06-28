# Image Generation Studio

A sleek, single-page React app for crafting AI image-generation prompts. Describe a vision, pick a style and aspect ratio, and the studio composes a request that's sent to the Claude API — returning a placeholder image, a vivid description, and tags for each result.

> **Note:** Image output currently uses [Picsum Photos](https://picsum.photos) placeholders. The Claude API turns your prompt into a description and tags; wire in a real image model (e.g. DALL·E 3) to generate actual artwork.

## Features

- **Prompt-driven workflow** — describe any image in natural language
- **Style presets** — Photorealistic, Oil Painting, Cyberpunk, Anime, Watercolor, 3D Render
- **Negative prompts** — specify what to avoid (optional)
- **Aspect ratios** — Square (1:1), Landscape (16:9), Portrait (9:16)
- **Quality toggle** — Standard or HD
- **Batch generation** — produce 1–4 images at once
- **Generation history** — revisit and reload the last 10 prompts
- **Download & open** — save results or open them in a new tab
- Polished dark/violet UI with hover effects and loading states

## Tech Stack

- [React 18](https://react.dev/)
- [Vite 5](https://vitejs.dev/)
- Claude API (`claude-sonnet-4-6`)

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ and npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Then open the URL Vite prints (typically <http://localhost:5173>).

### Build & Preview

```bash
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

## Project Structure

```
.
├── index.html          # HTML entry point
├── image-studio.jsx    # Main ImageStudio component (UI + generation logic)
├── src/
│   └── main.jsx        # React root, mounts ImageStudio
├── vite.config.js      # Vite + React plugin config
└── package.json
```

## How It Works

For each requested image, the app builds a final prompt from your description plus the selected style, then calls the Claude API. Claude responds with a JSON object containing a placeholder image URL, a one-sentence description, and a few tags, which the studio renders as cards.

## Configuration Notes

- The request to `https://api.anthropic.com/v1/messages` in `image-studio.jsx` is sent directly from the browser. For a production deployment, proxy this through a backend so your API key is never exposed client-side.
- Swap the placeholder image source for a real image-generation API to produce actual artwork.

## License

Private project — no license specified.
