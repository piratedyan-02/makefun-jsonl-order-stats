// Fastest JSONL Order Stats in Node 22
// Reads /input/<id>.in, writes /output/<id>.out (dirs overridable via
// MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR). Standard library only, no network.
//
// One byte-level pass over the whole file: keys are identified by length and
// first byte, string values are skipped with escape handling (so a note can
// contain escaped quotes / unicode escapes / look-alike field text), numbers
// and booleans are parsed in place. No JSON.parse, no per-line allocation
// except the region string used as the Map key.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function solve(buf) {
  const stats = new Map(); // region -> [count, refunded, sum, max]
  const n = buf.length;
  let i = 0;
  let region = null;
  let amount = 0;
  let refunded = 0;
  while (i < n) {
    const c = buf[i];
    if (c === 34) {
      // string: a key (keys are simple, no escapes)
      const ks = i + 1;
      let ke = ks;
      while (buf[ke] !== 34) ke++;
      const klen = ke - ks;
      const k0 = buf[ks];
      i = ke + 1;
      // skip colon and whitespace
      while (buf[i] !== 58) i++;
      i++;
      while (buf[i] === 32 || buf[i] === 9) i++;
      const v = buf[i];
      if (v === 34) {
        // string value, honour backslash escapes
        const vs = i + 1;
        let ve = vs;
        for (;;) {
          const ch = buf[ve];
          if (ch === 92) { ve += 2; continue; }
          if (ch === 34) break;
          ve++;
        }
        if (klen === 6 && k0 === 114) region = buf.toString("ascii", vs, ve); // region
        i = ve + 1;
      } else if (v === 116 || v === 102) {
        // true / false
        if (klen === 8) refunded = v === 116 ? 1 : 0; // refunded
        i += v === 116 ? 4 : 5;
      } else {
        // integer (amount, or id which we ignore)
        let num = 0;
        let neg = false;
        if (v === 45) { neg = true; i++; }
        while (i < n) {
          const d = buf[i] - 48;
          if (d < 0 || d > 9) break;
          num = num * 10 + d;
          i++;
        }
        if (klen === 6 && k0 === 97) amount = neg ? -num : num; // amount
      }
    } else if (c === 125) {
      // } : commit the record
      if (region !== null) {
        const e = stats.get(region);
        if (e === undefined) {
          stats.set(region, [1, refunded, amount, amount]);
        } else {
          e[0]++;
          e[1] += refunded;
          e[2] += amount;
          if (amount > e[3]) e[3] = amount;
        }
        region = null;
        amount = 0;
        refunded = 0;
      }
      i++;
    } else {
      i++;
    }
  }
  const regions = [...stats.keys()].sort();
  let out = "";
  for (const r of regions) {
    const e = stats.get(r);
    out += r + "," + e[0] + "," + e[1] + "," + e[2] + "," + e[3] + "\n";
  }
  return out;
}

mkdirSync(outputDir, { recursive: true });
for (const name of readdirSync(inputDir).sort()) {
  if (!name.endsWith(".in")) continue;
  const buf = readFileSync(join(inputDir, name));
  writeFileSync(join(outputDir, name.slice(0, -3) + ".out"), solve(buf));
}
