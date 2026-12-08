// Generates the PWA, iOS and browser icons directly from the GP vector monogram.
// Run with: node scripts/generate-icons.mjs
import { writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const GP_PATH =
  "M813.000122,33.832970 C1130.997070,33.832970 1448.494141,33.762379 1765.990967,33.969173 C1790.949585,33.985428 1816.012939,34.825863 1840.843506,37.204956 C1900.452393,42.916225 1957.824951,57.152103 2010.852417,86.085258 C2056.736816,111.120934 2094.335449,144.912399 2120.327148,190.707031 C2140.862061,226.887161 2151.137207,266.061615 2153.546387,307.468140 C2156.664062,361.054260 2146.653809,411.662781 2119.287598,458.254120 C2095.869385,498.124054 2063.071777,528.559448 2023.490845,551.948914 C1983.366577,575.659424 1939.839966,590.091675 1894.313354,599.021179 C1853.134399,607.097961 1811.533936,610.228210 1769.614014,610.199768 C1638.115234,610.110535 1506.616577,610.166992 1375.117798,610.167053 C1373.123779,610.167053 1371.129761,610.166931 1368.565430,610.166931 C1368.565430,676.069275 1368.565430,741.780273 1368.565430,807.744629 C1288.743774,807.744629 1209.492676,807.744629 1130.008057,807.744629 C1130.008057,675.953918 1130.008057,544.349304 1130.008057,412.000305 C1131.983032,412.000305 1134.071411,412.000275 1136.159790,412.000275 C1355.490967,412.000275 1574.822266,411.982208 1794.153442,412.027954 C1816.317139,412.032593 1837.965942,409.370453 1858.696411,401.099518 C1896.516968,386.010071 1916.598267,354.033020 1912.809204,314.314240 C1909.364502,278.203430 1888.424561,256.109650 1855.451294,243.959091 C1837.737061,237.431396 1819.281372,234.900360 1800.558350,234.896973 C1364.062500,234.818222 927.566711,234.844131 491.070862,234.824356 C453.035309,234.822632 416.151611,240.896149 381.063995,255.922211 C333.869232,276.133118 296.894623,307.465973 275.853027,355.310669 C250.252792,413.521027 255.533829,501.626495 324.508453,557.248291 C354.807953,581.682129 389.779694,595.310059 427.448181,602.955078 C448.252594,607.177368 469.334473,608.794861 490.527496,608.806946 C586.526611,608.861572 682.525696,608.832092 778.524780,608.832947 C779.681458,608.833008 780.838135,608.833008 782.404419,608.833008 C782.404419,571.535339 782.404419,534.462463 782.404419,496.592438 C649.622253,496.592438 516.663879,496.592438 382.313110,496.592438 C388.635620,488.969666 393.991119,482.484619 399.376404,476.024384 C440.566223,426.613129 481.785309,377.226227 522.892578,327.746460 C525.163879,325.012573 527.470093,324.092407 530.938721,324.094116 C692.603760,324.174988 854.268921,324.164459 1015.934021,324.164459 C1017.564331,324.164459 1019.194702,324.164459 1021.070435,324.164459 C1021.070435,485.582397 1021.070435,646.514404 1021.070435,807.999756 C1019.167786,807.999756 1017.214478,807.999817 1015.261230,807.999817 C836.429565,807.999817 657.595215,808.586182 478.767517,807.744690 C393.354431,807.342773 311.668976,788.669128 235.667938,748.632996 C173.728882,716.004517 121.691177,671.862122 82.981842,612.998657 C46.219860,557.096497 26.603109,495.577026 23.765068,428.733154 C21.726213,380.712311 28.133652,333.946869 45.138779,288.844421 C68.056679,228.059677 105.775436,178.095749 156.513779,137.867233 C212.159973,93.747444 275.638489,66.207588 344.377228,49.985863 C393.414093,38.413597 443.169800,33.720993 493.494049,33.789192 C599.829224,33.933292 706.164734,33.833004 813.000122,33.832970 z";

function buildIconSvg({ rounded = false, logoWidthRatio = 0.68 } = {}) {
  const S = 512;
  const logoW = S * logoWidthRatio;
  const scale = logoW / 2132;
  const tx = S / 2 - 1089 * scale;
  const ty = S / 2 - 420.9 * scale;
  const radius = rounded ? 114 : 0;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" width="${S}" height="${S}">
  <defs>
    <clipPath id="tile">
      <rect width="${S}" height="${S}" rx="${radius}" ry="${radius}"/>
    </clipPath>
    <linearGradient id="bg" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#111319"/>
      <stop offset="55%" stop-color="#09090b"/>
      <stop offset="100%" stop-color="#060608"/>
    </linearGradient>
    <radialGradient id="aurora-blue" cx="0.18" cy="0.14" r="0.72">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.26"/>
      <stop offset="55%" stop-color="#3b82f6" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="aurora-indigo" cx="0.88" cy="0.86" r="0.68">
      <stop offset="0%" stop-color="#6366f1" stop-opacity="0.2"/>
      <stop offset="60%" stop-color="#10b981" stop-opacity="0.05"/>
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="glyph" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e4e4e7"/>
    </linearGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.2"/>
      <stop offset="50%" stop-color="#ffffff" stop-opacity="0.06"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0.12"/>
    </linearGradient>
  </defs>
  <g clip-path="url(#tile)">
    <rect width="${S}" height="${S}" fill="url(#bg)"/>
    <rect width="${S}" height="${S}" fill="url(#aurora-blue)"/>
    <rect width="${S}" height="${S}" fill="url(#aurora-indigo)"/>
    ${
      rounded
        ? `<rect x="4" y="4" width="${S - 8}" height="${S - 8}" rx="${radius - 4}" ry="${radius - 4}" fill="none" stroke="url(#rim)" stroke-width="3"/>`
        : ""
    }
    <g transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${scale.toFixed(6)})">
      <path fill="url(#glyph)" d="${GP_PATH}"/>
    </g>
  </g>
</svg>`;
}

const publicDir = path.join(process.cwd(), "public");

// 1. Scalable SVG favicon (rounded dark badge, crisp in both light & dark browser tabs)
const faviconSvg = buildIconSvg({ rounded: true, logoWidthRatio: 0.7 });
await writeFile(path.join(publicDir, "icon.svg"), faviconSvg, "utf8");

// 2. iOS apple-icon.png (180x180, opaque full-bleed square — iOS applies the squircle mask)
const appleSvg = buildIconSvg({ rounded: false, logoWidthRatio: 0.66 });
await sharp(Buffer.from(appleSvg))
  .resize(180, 180)
  .flatten({ background: "#09090b" })
  .png({ compressionLevel: 9 })
  .toFile(path.join(publicDir, "apple-icon.png"));

// 3. Standard PWA / browser PNG icons (192x192 and 512x512, rounded dark badge)
const badgeSvg = Buffer.from(faviconSvg);
await sharp(badgeSvg).resize(192, 192).png({ compressionLevel: 9 }).toFile(path.join(publicDir, "icon-192.png"));
await sharp(badgeSvg).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(publicDir, "icon-512.png"));
await sharp(badgeSvg).resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(publicDir, "icon.png"));

// 4. Maskable PWA icon for Android adaptive shapes (extra safe zone inside center 80% circle)
const maskableSvg = buildIconSvg({ rounded: false, logoWidthRatio: 0.58 });
await sharp(Buffer.from(maskableSvg))
  .resize(512, 512)
  .flatten({ background: "#09090b" })
  .png({ compressionLevel: 9 })
  .toFile(path.join(publicDir, "icon-maskable-512.png"));

console.log("Icons generated in public/: icon.svg, apple-icon.png, icon.png, icon-192.png, icon-512.png, icon-maskable-512.png");
