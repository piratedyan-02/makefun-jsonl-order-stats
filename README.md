[![make.fun](https://make.fun/badge/u-zbgdsb-fastest-jsonl-order-stats-in-node-22-fea2257e.svg)](https://make.fun/bounty/u-zbgdsb-fastest-jsonl-order-stats-in-node-22-fea2257e)
[![Rank](https://make.fun/badge/u-zbgdsb-fastest-jsonl-order-stats-in-node-22-fea2257e/piratedyan-02/makefun-jsonl-order-stats/rank.svg)](https://make.fun/bounty/u-zbgdsb-fastest-jsonl-order-stats-in-node-22-fea2257e)
[![Reward](https://make.fun/badge/u-zbgdsb-fastest-jsonl-order-stats-in-node-22-fea2257e/piratedyan-02/makefun-jsonl-order-stats/reward.svg)](https://make.fun/bounty/u-zbgdsb-fastest-jsonl-order-stats-in-node-22-fea2257e)

# Fastest JSONL Order Stats in Node 22

Entry for the make.fun bounty [Fastest JSONL Order Stats in Node 22](https://make.fun/bounty/u-zbgdsb-fastest-jsonl-order-stats-in-node-22-fea2257e) by @piratedyan-02.

Node 22, standard library only (`main.mjs`, no network). Reads `/input/<id>.in` and writes `/output/<id>.out`: for every distinct region, `region,count,refunded_count,sum_amount,max_amount`, regions in ascending byte order, exact integer sums.

One byte-level pass over the whole file — keys identified by length and first byte, string values skipped with backslash-escape handling (so a `note` can contain escaped quotes, unicode escapes and look-alike field text), integers and booleans parsed in place. No `JSON.parse`, no per-line allocation beyond the region Map key. Fields may arrive in any order; CRLF endings and a missing final newline are handled. Verified against an independent Python reference on 5,000 shuffled-field records with hostile notes, plus the empty file; about 0.23 s on a 19 MB generated log locally, deterministic across runs.

```sh
MAKEFUN_INPUT_DIR=input MAKEFUN_OUTPUT_DIR=output node main.mjs
```
