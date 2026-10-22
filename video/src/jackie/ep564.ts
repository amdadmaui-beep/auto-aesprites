// The Jackie and Laurie Show #564 ("It's 1985 in Anchorage"), two vertical clips.
// Times are seconds into each cut (public/jackie/ep564/<id>_top|bot.mp4 + <id>.wav).
// Captions: word for word (Whisper medium.en), *WORD* = lime. Jackie = top panel, Laurie = bottom.
export type Speaker = "J" | "L";
export type PodCaption = { t0: number; t1: number; text: string };
export type PodClip = {
  id: string;
  length: number;
  hook: { text: string; lime?: boolean }[];
  hookEnd: number;
  captions: PodCaption[];
  // Gentle punch-ins, only where it's certain who is talking or reacting.
  punches: { who: Speaker; t0: number; t1: number }[];
  // Rummikub-style tiles for a spelled-out word.
  tiles: { t0: number; t1: number; letters: string; step: number }[];
  // A small lime card, e.g. the check she had to help write.
  card?: { t0: number; t1: number; kicker: string; amount: string };
};

const rummy: PodClip = {
  id: "rummy",
  length: 91.52,
  hook: [{ text: "IS IT" }, { text: "RUMMY CUB", lime: true }, { text: "OR RUMMY CUBE?" }],
  hookEnd: 3.8,
  captions: [
    { t0: 0.0, t1: 1.95, text: "AND SO I JUST STARTED GOING," },
    { t0: 2.08, t1: 3.85, text: "SHEILA RATNER, IT'S *RUMMY CUBE.*" },
    { t0: 3.98, t1: 6.05, text: "NOW, JACKIE, IT'S *RUMMY CUB,*" },
    { t0: 6.14, t1: 8.4, text: "NOT RUMMY CUBE." },
    { t0: 8.6, t1: 10.5, text: "IT IS NOT, IT IS *RUMMY CUBE.*" },
    { t0: 10.6, t1: 11.35, text: "NO." },
    { t0: 11.46, t1: 14.1, text: "BUT DO YOU NEED IT TO BE *RUMMY CUB?*" },
    { t0: 14.2, t1: 15.05, text: "CAUSE IT CAN BE." },
    { t0: 15.12, t1: 15.96, text: "NO, IT'S RUMMY CUB." },
    { t0: 16.0, t1: 17.45, text: "WHY DO YOU NEED IT? WHY?" },
    { t0: 17.52, t1: 20.05, text: "CAUSE THAT'S HOW *I* SAY IT." },
    { t0: 20.16, t1: 21.85, text: "OH, CAUSE THAT'S HOW *YOU* SAY IT?" },
    { t0: 21.9, t1: 22.92, text: "BUT IT'S NOT." },
    { t0: 22.98, t1: 25.42, text: "YOU DON'T PLAY IT *SEVEN TIMES A WEEK.*" },
    { t0: 25.5, t1: 28.3, text: "IT'S R-U-M-M-I-K-U-B." },
    { t0: 28.42, t1: 31.0, text: "DO YOU SAY, DO YOU SAY *PATTIES*" },
    { t0: 31.0, t1: 32.9, text: "OR DO YOU SAY PATTIES?" },
    { t0: 33.02, t1: 34.3, text: "WHAT? *HAITI?*" },
    { t0: 34.42, t1: 35.75, text: "I SAY HAITI." },
    { t0: 35.86, t1: 37.5, text: "WHAT ARE YOU TALKING ABOUT? P-A-T-Y." },
    { t0: 37.6, t1: 39.1, text: "I'M TALKING ABOUT A, THERE'S A DINER" },
    { t0: 39.1, t1: 41.45, text: "ON RIVERSIDE SPELLED *P-A-T-Y.*" },
    { t0: 41.52, t1: 43.75, text: "HOW DO YOU PRONOUNCE THAT?" },
    { t0: 43.84, t1: 45.3, text: "PATTIES." },
    { t0: 45.4, t1: 46.4, text: "RIGHT." },
    { t0: 46.48, t1: 47.96, text: "*ANDY* ALWAYS SAYS PATTIES." },
    { t0: 48.0, t1: 49.05, text: "OKAY. AND I'M LIKE," },
    { t0: 49.05, t1: 49.6, text: "STOP BEING WEIRD." },
    { t0: 49.6, t1: 51.72, text: "WHY AM I BEING BROUGHT INTO YOUR *MARRIAGE* RIGHT NOW?" },
    { t0: 51.82, t1: 54.45, text: "I'M TELLING YOU IT'S RUMMY CUB, IT'S NOT RUMMY CUBE." },
    { t0: 55.16, t1: 56.38, text: "BECAUSE YOU DIDN'T KNOW IT," },
    { t0: 56.4, t1: 59.4, text: "BUT YOU'RE IN A *THROUPLE.*" },
    { t0: 59.54, t1: 61.45, text: "RIGHT, I DON'T KNOW IF YOU KNOW THIS ABOUT ENGLISH." },
    { t0: 61.6, t1: 63.3, text: "IT GETS, IT GETS *DODGY.*" },
    { t0: 63.42, t1: 65.95, text: "IT'S NOT ENGLISH. IT'S A DIFFERENT LANGUAGE." },
    { t0: 66.16, t1: 69.75, text: "IT'S R-U-M-M-I-K-U-B." },
    { t0: 69.88, t1: 70.66, text: "*RUMMY CUB.*" },
    { t0: 70.72, t1: 72.95, text: "YEAH, IT'S NOT, IT'S NOT A REAL WORD." },
    { t0: 73.14, t1: 73.88, text: "OH MY GOD." },
    { t0: 73.94, t1: 75.33, text: "ANYONE CAN PRONOUNCE IT HOWEVER THEY WANT." },
    { t0: 75.36, t1: 77.15, text: "ALL RIGHT. IT CAN'T POSSIBLY MATTER." },
    { t0: 77.2, t1: 80.15, text: "I JUST WANTED TO SAVE YOU SOME *EMBARRASSMENT,*" },
    { t0: 80.28, t1: 84.6, text: "BUT YOU HAVE *NO EMBARRASSMENT.*" },
    { t0: 84.76, t1: 86.2, text: "I NEED..." },
    { t0: 86.3, t1: 87.15, text: "WOW." },
    { t0: 87.28, t1: 89.05, text: "THAT IS SUCH A *BOMB* THING TO SAY." },
    { t0: 89.18, t1: 91.52, text: "I JUST WANTED TO SAVE YOU SOME EMBARRASSMENT." },
  ],
  punches: [
    { who: "L", t0: 3.98, t1: 7.2 },
    { who: "J", t0: 55.16, t1: 58.8 },
    { who: "L", t0: 77.2, t1: 83.4 },
    { who: "J", t0: 86.3, t1: 91.3 },
  ],
  tiles: [
    { t0: 25.5, t1: 28.3, letters: "RUMMIKUB", step: 0.27 },
    { t0: 66.16, t1: 69.75, letters: "RUMMIKUB", step: 0.35 },
  ],
};

const check: PodClip = {
  id: "check",
  length: 31.65,
  hook: [{ text: "GEN Z" }, { text: "VS. A CHECK", lime: true }],
  hookEnd: 3.6,
  captions: [
    { t0: 0.0, t1: 2.7, text: "AND THEN *BRAD*, THE BOOKER," },
    { t0: 2.84, t1: 4.12, text: "HE KIND OF RUNS IT." },
    { t0: 4.22, t1: 5.74, text: "ALL RIGHT, THIS IS REALLY FUNNY" },
    { t0: 5.74, t1: 8.8, text: "BECAUSE HE'S LIKE 25 OR 20 SOMETHING," },
    { t0: 8.98, t1: 9.7, text: "*GEN Z,*" },
    { t0: 9.78, t1: 12.2, text: "AND HE ASKED IF I WANTED TO GET PAID IN VENMO" },
    { t0: 12.2, t1: 14.3, text: "OR A CHECK, AND I SAID A *CHECK,*" },
    { t0: 14.38, t1: 16.65, text: "AND THEN I HAD TO HELP HIM *WRITE THE CHECK.*" },
    { t0: 16.76, t1: 18.52, text: "I'M LIKE, \"YOU WRITE *$2,000*,\"" },
    { t0: 18.54, t1: 20.14, text: "AND THEN I WAS LIKE, MY SON WOULD NOT KNOW" },
    { t0: 20.14, t1: 21.06, text: "HOW TO DO THAT EITHER." },
    { t0: 21.16, t1: 23.45, text: "IT'S JUST *NOT IN THERE.*" },
    { t0: 23.58, t1: 24.98, text: "WELL, HOW DOES HE OWN A" },
    { t0: 24.98, t1: 26.88, text: "*CHECKBOOK* AND NOT KNOW HOW TO WRITE A CHECK?" },
    { t0: 26.88, t1: 28.75, text: "NO ONE EVER *ASKS* HIM." },
    { t0: 28.86, t1: 30.6, text: "EVERYONE ELSE IS COOL AND WANTS VENMO," },
    { t0: 30.64, t1: 31.65, text: "BUT I WANT A *CHECK.*" },
  ],
  punches: [
    { who: "L", t0: 8.98, t1: 10.4 },
    { who: "J", t0: 23.58, t1: 26.9 },
    { who: "L", t0: 26.88, t1: 28.6 },
  ],
  tiles: [],
  card: { t0: 17.38, t1: 21.1, kicker: "PAY TO THE ORDER OF", amount: "$2,000.00" },
};

export const CLIPS: Record<string, PodClip> = { rummy, check };
