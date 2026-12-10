// Bebas Neue advance widths per character at font-size 1000, measured from the font file with
// PIL (tools/fonts/Bebas.ttf, the same Google font Remotion loads). Used to fit caption lines inside
// the frame before rendering, so a long line can never run off the screen.
export const BEBAS_AVG = 389;
export const BEBAS_W: Record<string, number> = {" ": 160, "!": 210, "\"": 336, "#": 412, "$": 400, "%": 589, "&": 417, "'": 188, "(": 276, ")": 276, "*": 422, "+": 400, ",": 188, "-": 270, ".": 188, "/": 389, "0": 400, "1": 400, "2": 400, "3": 400, "4": 400, "5": 400, "6": 400, "7": 400, "8": 400, "9": 400, ":": 188, ";": 188, "<": 400, "=": 400, ">": 400, "?": 363, "@": 696, "A": 401, "B": 404, "C": 383, "D": 406, "E": 363, "F": 344, "G": 391, "H": 420, "I": 192, "J": 265, "K": 414, "L": 344, "M": 538, "N": 427, "O": 400, "P": 386, "Q": 400, "R": 403, "S": 372, "T": 364, "U": 402, "V": 382, "W": 557, "X": 406, "Y": 394, "Z": 362, "[": 276, "\\": 389, "]": 276, "^": 400, "_": 300, "`": 500, "a": 401, "b": 404, "c": 383, "d": 406, "e": 363, "f": 344, "g": 391, "h": 420, "i": 192, "j": 265, "k": 414, "l": 344, "m": 538, "n": 427, "o": 400, "p": 386, "q": 400, "r": 403, "s": 372, "t": 364, "u": 402, "v": 382, "w": 557, "x": 406, "y": 394, "z": 362, "{": 276, "|": 500, "}": 276, "~": 400, "’": 188, "“": 336, "”": 336, "…": 500, "·": 188};

// Width in px of `text` at `size`, with `spacing` px letter-spacing and `gap` px between words
// (pass gap = undefined to count the font's own space).
export const textWidth = (text: string, size: number, spacing = 0, gap?: number) => {
  let w = 0;
  for (const ch of text) w += ch === " " && gap !== undefined ? 0 : ((BEBAS_W[ch] ?? BEBAS_AVG) * size) / 1000 + spacing;
  if (gap !== undefined) w += gap * (text.split(" ").length - 1);
  return w;
};

// Largest font size up to `size` at which the line fits in `max` px (gap given as a share of size).
export const fitSize = (text: string, size: number, max: number, spacing = 0, gapEm?: number) => {
  const w = textWidth(text, size, spacing, gapEm === undefined ? undefined : gapEm * size);
  return w <= max ? size : Math.floor((size * max) / w);
};
