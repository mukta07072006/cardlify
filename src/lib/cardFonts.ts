/**
 * Card font library — the single source used by BOTH the template editor
 * and the public card generator, so preview and output always match.
 * (Previously duplicated verbatim in TemplateEditor and SubmissionForm.)
 */

export interface CardFont {
  name: string;
  category: string;
  weights: number[];
}

export const CARD_FONTS: CardFont[] = [
  { name: 'Inter', category: 'Sans-serif', weights: [300, 400, 500, 600, 700, 800] },
  { name: 'Roboto', category: 'Sans-serif', weights: [300, 400, 500, 700, 900] },
  { name: 'Open Sans', category: 'Sans-serif', weights: [300, 400, 600, 700, 800] },
  { name: 'Montserrat', category: 'Sans-serif', weights: [300, 400, 500, 600, 700, 800, 900] },
  { name: 'Poppins', category: 'Sans-serif', weights: [300, 400, 500, 600, 700, 800] },
  { name: 'Lato', category: 'Sans-serif', weights: [300, 400, 700, 900] },
  { name: 'Raleway', category: 'Sans-serif', weights: [300, 400, 500, 600, 700, 800] },
  { name: 'Nunito', category: 'Sans-serif', weights: [300, 400, 600, 700, 800] },
  { name: 'Playfair Display', category: 'Serif', weights: [400, 500, 600, 700, 800, 900] },
  { name: 'Merriweather', category: 'Serif', weights: [300, 400, 700, 900] },
  { name: 'Lora', category: 'Serif', weights: [400, 500, 600, 700] },
  { name: 'PT Serif', category: 'Serif', weights: [400, 700] },
  { name: 'Crimson Text', category: 'Serif', weights: [400, 600, 700] },
  { name: 'Bebas Neue', category: 'Display', weights: [400] },
  { name: 'Oswald', category: 'Display', weights: [300, 400, 500, 600, 700] },
  { name: 'Righteous', category: 'Display', weights: [400] },
  { name: 'Pacifico', category: 'Handwriting', weights: [400] },
  { name: 'Dancing Script', category: 'Handwriting', weights: [400, 500, 600, 700] },
  { name: 'Caveat', category: 'Handwriting', weights: [400, 500, 600, 700] },
  { name: 'Roboto Mono', category: 'Monospace', weights: [300, 400, 500, 600, 700] },
  { name: 'Fira Code', category: 'Monospace', weights: [300, 400, 500, 600, 700] },
  { name: 'JetBrains Mono', category: 'Monospace', weights: [300, 400, 500, 600, 700, 800] },
  // Bangla Fonts
  { name: 'Noto Sans Bengali', category: 'Bangla', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { name: 'Noto Serif Bengali', category: 'Bangla', weights: [100, 200, 300, 400, 500, 600, 700, 800, 900] },
  { name: 'Hind Siliguri', category: 'Bangla', weights: [300, 400, 500, 600, 700] },
  { name: 'Baloo Da 2', category: 'Bangla', weights: [400, 500, 600, 700, 800] },
  { name: 'Mina', category: 'Bangla', weights: [400, 700] },
  { name: 'Tiro Bangla', category: 'Bangla', weights: [400] },
];

export const googleFontsHref = (fonts: CardFont[] = CARD_FONTS): string => {
  const families = fonts
    .map((font) => `${font.name.replace(/ /g, "+")}:wght@${font.weights.join(";")}`)
    .join("&family=");
  return `https://fonts.googleapis.com/css2?family=${families}&display=swap`;
};

let loadPromise: Promise<boolean> | null = null;

/**
 * Load every card font once per page and wait until the browser reports
 * them usable. With `preloadCanvas`, also warm the canvas font cache
 * (Latin + Bangla glyphs) so generated cards do not fall back silently.
 */
export function loadCardFonts(options: { preloadCanvas?: boolean } = {}): Promise<boolean> {
  if (loadPromise) return loadPromise;
  loadPromise = (async () => {
    try {
      const link = document.createElement("link");
      link.href = googleFontsHref();
      link.rel = "stylesheet";
      document.head.appendChild(link);
      await document.fonts.ready;

      for (let attempt = 0; attempt < 20; attempt += 1) {
        const ready = CARD_FONTS.every((font) =>
          font.weights.every((weight) => document.fonts.check(`${weight} 16px "${font.name}"`)),
        );
        if (ready) break;
        await new Promise((resolve) => setTimeout(resolve, 200));
      }

      if (options.preloadCanvas) {
        const ctx = document.createElement("canvas").getContext("2d");
        if (ctx) {
          for (const font of CARD_FONTS) {
            for (const weight of font.weights) {
              ctx.font = `${weight} 16px "${font.name}", sans-serif`;
              ctx.fillText("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 0, 0);
              ctx.fillText("আমি বাংলা গান গাই", 0, 0);
            }
          }
        }
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      return true;
    } catch (error) {
      console.error("Error loading card fonts:", error);
      return false;
    }
  })();
  return loadPromise;
}
