// Captions for the "Dad is 88" bit (Alter-Kashian, 26:10-27:38), word for word.
// Times are seconds into public/jackie/dad-88_9x16.mp4.
// Line syntax: "/" splits lines, *WORD* = lime accent, a line starting with "!" = big lime line.
// Instagram note: the dark lines (13.7, 22.5, 26.3, 27.7) are kept verbatim but never accented,
// enlarged, boxed or given SFX.
export type Cap = { t0: number; t1: number; text: string; ring?: boolean; box?: string; boxAt?: number };

export const CAPTIONS: Cap[] = [
  { t0: 0.0, t1: 1.3, text: "BUT THE LAST TIME," },
  { t0: 1.34, t1: 2.8, text: "I WAS SUPER DEPRESSED." },
  { t0: 2.82, t1: 3.88, text: "I WAS IN MY EARLY *30s*," },
  { t0: 3.9, t1: 5.0, text: "AND FOR SOME REASON," },
  { t0: 5.04, t1: 7.32, text: "I DECIDED TO TALK/TO MY *FATHER* ABOUT IT." },
  { t0: 7.36, t1: 9.1, text: "HE WAS THE ONE/WHO WAS AROUND," },
  { t0: 9.14, t1: 10.86, text: "AND SO I WAS TELLING HIM/HOW DEPRESSED I WAS," },
  { t0: 10.88, t1: 12.3, text: "AND HE GOES, \"YEAH, YEAH," },
  { t0: 12.34, t1: 13.7, text: "SOMETIMES IN YOUR/*20s AND 30s*," },
  { t0: 13.72, t1: 15.0, text: "YOU WANNA KILL YOURSELF.\"" },
  { t0: 15.06, t1: 17.2, text: "AND I WAS LIKE,/\"HOW IS THAT *HELPFUL?*\"" },
  { t0: 17.78, t1: 19.34, text: "AND HE SAID, \"WELL,/HEAR ME OUT, HEAR ME OUT.\"" },
  { t0: 19.38, t1: 20.72, text: "AND I WAS LIKE, \"OKAY.\"" },
  { t0: 20.76, t1: 22.46, text: "HE SAID, \"SOMETIMES/IN YOUR *20s AND 30s*," },
  { t0: 22.5, t1: 23.3, text: "YOU WANNA KILL YOURSELF," },
  { t0: 23.34, t1: 24.72, text: "BUT HERE'S THE *GOOD NEWS.*" },
  { t0: 24.76, t1: 26.24, text: "IN YOUR *40s AND 50s*," },
  { t0: 26.28, t1: 27.64, text: "YOU DON'T WANNA/KILL YOURSELF ANYMORE." },
  { t0: 27.68, t1: 30.2, text: "SOMETIMES YOU/JUST WANNA DIE.\"" },
  { t0: 34.22, t1: 36.12, text: "BUT HERE'S THE/REALLY *GOOD NEWS*" },
  { t0: 36.16, t1: 37.88, text: "IS IF YOU COULD MAKE IT TO/!60," },
  { t0: 37.92, t1: 39.6, text: "YOU'RE KINDA *HOME FREE.*" },
  { t0: 39.78, t1: 41.08, text: "BECAUSE ONCE YOU'RE *60*,/YOU'RE LIKE," },
  { t0: 41.12, t1: 43.36, text: "\"I NEED LIKE/!15/MORE YEARS.\"" },
  { t0: 43.44, t1: 44.46, text: "ONCE YOU'RE *70*,/YOU'RE LIKE," },
  { t0: 44.5, t1: 46.2, text: "\"I NEED LIKE/!SEVEN OR EIGHT/MORE YEARS.\"" },
  { t0: 46.26, t1: 48.7, text: "MY DAD IS/!88/YEARS OLD.", ring: true },
  { t0: 48.78, t1: 50.28, text: "FOR SOME REASON,/HE IS CONVINCED" },
  { t0: 50.32, t1: 52.82, text: "HE IS GOING TO DIE/IN *AUGUST.*" },
  { t0: 52.88, t1: 53.98, text: "WE DON'T KNOW WHY," },
  { t0: 54.02, t1: 55.3, text: "BUT EVERY YEAR," },
  { t0: 55.36, t1: 56.72, text: "ON/!SEPTEMBER 2ND," },
  { t0: 56.76, t1: 57.82, text: "I GET A CALL/FROM HIM GOING," },
  { t0: 57.86, t1: 60.6, text: "\"I GUESS/I'M GOOD.\"", box: "GOOD.", boxAt: 58.42 },
  { t0: 61.22, t1: 63.48, text: "I DON'T KNOW HOW HE HAS/SOLD HIMSELF A BILL OF GOODS" },
  { t0: 63.52, t1: 65.46, text: "THAT HE DOESN'T HAVE/TO WORRY ABOUT DYING" },
  { t0: 65.5, t1: 67.96, text: "FOR/!11 MONTHS/A YEAR." },
  { t0: 68.06, t1: 70.8, text: "BUT STARTING/!AUGUST 1," },
  { t0: 70.86, t1: 72.2, text: "HE'S LIKE..." },
  { t0: 72.24, t1: 73.86, text: "LIKE HE'S BEING *CHASED.*" },
  { t0: 73.9, t1: 75.46, text: "I WAS LIKE, \"WHAT DO YOU/THINK IS HAP-\"" },
  { t0: 75.5, t1: 76.86, text: "\"GOING TO... *WHY?*\"" },
  { t0: 76.9, t1: 79.34, text: "ANYWAY, SO" },
  { t0: 79.38, t1: 81.3, text: "HE WON'T BUY A/!GREEN BANANA/IN AUGUST" },
  { t0: 81.34, t1: 83.9, text: "IS WHAT HE LIKES TO SAY." },
  { t0: 84.06, t1: 85.6, text: "BUT IF HE CAN EAT IT *RIPE*," },
  { t0: 85.64, t1: 87.0, text: "HE'LL ALWAYS BE LIKE,/\"THAT'S A GOOD DAY.\"", box: "GOOD DAY.\"", boxAt: 86.58 },
];

// Age tag above the captions; ticks as the story moves through the decades.
export const AGE_TAG: { t0: number; t1: number; label: string }[] = [
  { t0: 12.34, t1: 24.76, label: "20s & 30s" },
  { t0: 24.76, t1: 36.16, label: "40s & 50s" },
  { t0: 37.34, t1: 43.44, label: "AGE 60" },
  { t0: 43.9, t1: 46.26, label: "AGE 70" },
];

// Key beats for graphics and SFX (seconds).
export const BEATS = {
  hookEnd: 3.9,
  yearsLeft15: 41.84,
  yearsLeft8: 45.02,
  yearsEnd: 46.2,
  calA: [48.78, 60.6] as const,
  august: 51.78,
  sept2: 55.84,
  good: 58.42,
  calB: [65.5, 73.86] as const,
  elevenMonths: 65.8,
  aug1: 68.96,
  banana: [79.38, 83.9] as const,
  noAugust: 80.7,
  endCard: 87.0,
};
