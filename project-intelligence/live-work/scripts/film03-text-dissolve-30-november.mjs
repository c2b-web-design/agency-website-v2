// FILM 3, THE TEXT's DISSOLVE, TAKE 3: MATCHED TO THE HERO AS IT IS NOW (30 November 2026; Carl: "if it doesnt match the hero
// now change it so it does"). Take 2 (`film03-text-dissolve-25-november.mjs`) dissolved the home page into the OLD opening held
// at 7.5 s; the hero now opens with the FLOWING opening (the 2D headline, the 3D growing out of its back). READ-ONLY.
// (1) the HOME PAGE as it is now (`/`), a still at Carl's window (1896 x 946), the scrollbar gutter off from the first layout;
// (2) the opening's frames from `…\2026-11-30_intro_2d-3d_home\frames` (`film03-intro-capture-30-november.mjs`, the same size).
// The cut: the home page 2 s → a 2 s dissolve onto the opening HELD at HOLD_F (the flat headline in, the 3D not yet grown) →
// the opening plays on from HOLD_F to END_F (the logo in and leaning). Out (argv[2]): home.png, overlay.png (the two at 50%,
// to check the text registers), film.mp4 (30 fps, CFR, at the window's size).
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
const [OUT, INTRO] = process.argv.slice(2);
const HOLD_F = Number(process.env.HOLD_F ?? 24), END_F = Number(process.env.END_F ?? 135);
const b = await chromium.launch({ channel: "chrome", args: ["--hide-scrollbars"] });
// at CARL's WINDOW: the text registers only there (see `film03-intro-capture-30-november.mjs`); VIEW_W / VIEW_H override
const p = await b.newPage({ viewport: { width: Number(process.env.VIEW_W ?? 1896), height: Number(process.env.VIEW_H ?? 946) }, deviceScaleFactor: 1 });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
await p.addInitScript(() => {
  const put = () => { const st = document.createElement("style"); st.textContent = "html{scrollbar-gutter:auto!important} nextjs-portal{display:none!important}"; (document.head || document.documentElement).appendChild(st); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", put); else put();
});
await p.goto("http://localhost:3000/", { waitUntil: "load" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(4000); // the page's own entrance settled
await p.screenshot({ path: `${OUT}/home.png` });
await b.close();
const hold = `${INTRO}/frames/${String(HOLD_F).padStart(4, "0")}.png`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-i", `${OUT}/home.png`, "-i", hold, "-filter_complex", "[0][1]blend=all_mode=average", `${OUT}/overlay.png`]);
// home 2 s; the held frame 2 s, dissolved over the home page; then the opening from HOLD_F to END_F
const play = `${INTRO}/frames/%04d.png`;
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y",
  "-loop", "1", "-t", "4", "-framerate", "30", "-i", `${OUT}/home.png`,
  "-loop", "1", "-t", "2", "-framerate", "30", "-i", hold,
  "-framerate", "30", "-start_number", String(HOLD_F), "-i", play,
  "-filter_complex", `[0][1]xfade=transition=fade:duration=2:offset=2[a];[2]trim=end_frame=${END_F - HOLD_F + 1},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]`,
  "-map", "[v]", "-r", "30", "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p", `${OUT}/film.mp4`]);
console.log("page errors:", errors.length, errors);
