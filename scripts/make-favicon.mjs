import sharp from "sharp";
import { mkdirSync, writeFileSync } from "fs";

// White TR mark on transparent background for browser tabs / dark chrome.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="320 120 340 250">
  <path fill="#ffffff" d="M330,130.4H600C629,130.8 648,156.5 649,186C649,215 630,239 578.3,247.3L648,320C662,334 674,343 718.3,350.7H642Q630,349 621.5,340L533.5,241C578,241.5 613,228 611,184C611,160 598,140.5 570,140.5H467.4V256.5L440.5,278V350.7H365C395,343.7 425,315 430,280V140.5H373.3C352,141.5 331.5,160 330,176.6Z"/>
  <path fill="#ffffff" d="M451.7,283.6L467.5,269.3V350.7H451.7ZM478.3,247.6L515.7,216.2V350.7H508.4V231.4L490.4,247.4V350.7H478.3ZM526,270.4L552.3,297V350.7H548.2V298.8L540.7,291.3V350.7H526Z"/>
</svg>`;

mkdirSync("public", { recursive: true });

const base = sharp(Buffer.from(svg)).resize(512, 512, {
  fit: "contain",
  background: { r: 0, g: 0, b: 0, alpha: 0 },
});

await base.clone().png().toFile("src/app/icon.png");
await base.clone().resize(180, 180).png().toFile("src/app/apple-icon.png");
await base.clone().resize(32, 32).png().toFile("public/favicon.png");

const icoPng = await base.clone().resize(32, 32).png().toBuffer();
writeFileSync("src/app/favicon.ico", icoPng);
writeFileSync("public/favicon.ico", icoPng);

console.log("Wrote white-on-transparent icon.png, apple-icon.png, favicon.ico");
