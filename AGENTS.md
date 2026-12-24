# Prototype Instructions

Run the local server yourself and open the preview in the browser available to this environment. Do not give the user server-start instructions when you can run it.

Before making substantial visual changes, use the Product Design plugin's `get-context` skill when the visual source is unclear or no longer matches the current goal. When the user gives durable prototype-specific design feedback, preferences, or decisions, record them in `AGENTS.md`.

When implementing from a selected generated mock, treat that image as the source of truth for layout, component anatomy, density, spacing, color, typography, visible content, and hierarchy.

Build app UI in `src/`. Keep `.openai/hosting.json`, `worker/index.js`, `scripts/prepare-sites-build.mjs`, and `tests/sites-worker.test.mjs` intact so the same local prototype can be handed to Sites. Before a Sites handoff, run `npm run build` and `npm run test:sites`; the build must leave `dist/client/index.html`, `dist/server/index.js`, and `dist/.openai/hosting.json`.

## Durable design direction

- Open the site in Chinese by default and let visitors switch to English in the header. Localize the main navigation and the cover and photography archive prompts in both languages.
- Use Jiayue's own handwriting in black. Gently balance the stroke widths of the header signature, preserving its two-line stagger and tapered ends. Make the horizontally aligned “About Me” lettering slightly heavier using black.
- Keep the portfolio minimal and editorial, with generous pure-white whitespace.
- Use small, asymmetrically placed photographs rather than a dense uniform grid.
- Add only restrained, original hand-drawn marks and small vermilion-red type accents.
- Preserve source photography aspect ratios and let each image breathe.
- Keep the cover full-bleed and softly blurred, with a small centered sans-serif name and no secondary imagery.
- Let small ocean keepsakes (flowers, white pearls, starfish, and varied shells) continue appearing indefinitely at scattered random positions every few seconds. Limit only the number simultaneously waiting for a click, not the ongoing generation cycle. Preserve older settled objects visually by baking them into a static accumulation layer when they leave the live physics pool, so the collection never visibly disappears while long sessions remain performant. Keep the live physics pool conservatively capped (about 120 objects on desktop and 72 on mobile). Randomize the size of every individual instance across a visibly varied range, including repeated instances of the same motif; blue conches and pearl starfish may remain relatively prominent. They only fall after a visitor clicks them. Use natural gravity, restrained bounce, rolling, strong rotational damping, friction, and mutual collision; landed objects stop naturally, remain, and gradually form an irregular collectible pile. Keep the palette muted sea blue, pearl white, and warm ivory, and never obscure the title or navigation.
- Keep the personal introduction typography restrained and smaller than the original concept.
- Replace the traditional table of contents and chapter pages with a rapid random-image sequence: show one photograph at a time in the exact center, switch every 0.3 seconds, pause on hover or keyboard focus, and open that photograph's large-format detail and caption when clicked.
- Mix new and existing photos across locations in the lightbox. Keep its order stable between visits so Jiayue can refer to each photo by number when reviewing captions and locations. Show Chinese place names in Chinese mode and the existing place names in English mode.
- Preload and decode the full photography sequence before the 0.3-second playback begins; use clean hard cuts so rapid switching never exposes black frames or partially decoded images.
- Avoid oversized headings, presentation-like chapter title pages, and long blocks of standalone introductory copy.
- Style the about page like an intimate personal creator profile: pure white background, a large lifestyle portrait beside the biography, and restrained handwritten display type for the name and “ABOUT ME”; keep body text sans-serif.
- Keep compact contact icons in the top-right header and reveal the email or phone detail on click rather than displaying private contact data persistently.
- Keep the about-page biography grounded in concrete project experience: lead with the Brera 250th-anniversary immersive imaging project and gallery work, then introduce generative AI as a supporting extension of the workflow.
- Crop the supplied portrait so the subject sits slightly above center, with less empty sky above the head.
- The required information architecture is: immersive cover, one concise personal introduction, and one interactive photography archive; omit a standalone end page.
