// Win rate, stars and coins of simulated players per scene: node scripts/balance-report.mjs [mode]
import { playRound } from './bot.mjs'
const mode = process.argv[2] ?? 'normal'
const lvl = Number(process.argv[3] ?? 0)
const up = { capacity: lvl, value: lvl, quiet: lvl, calm: lvl, items: lvl }
console.log('scene  | skill .3: win stars peak | .55: win stars peak coins/target 3* | .85: win stars')
for (let n = 1; n <= 30; n += n < 6 ? 1 : 3) {
  const row = [0.3, 0.55, 0.85].map((skill) => {
    const N = 120
    const r = Array.from({ length: N }, (_, i) => playRound({ n, mode, up, skill, seed: i + 1 }))
    const avg = (f) => r.reduce((a, x) => a + f(x), 0) / N
    return { win: avg((x) => +x.win), stars: avg((x) => x.stars), peak: avg((x) => x.peak), raw: avg((x) => x.raw), s3: avg((x) => +(x.stars === 3)), target: r[0].target, farts: avg((x) => x.farts) }
  })
  const f = (x) => x.toFixed(2)
  console.log(String(n).padStart(2), row.map((r) => `${f(r.win)} ${f(r.stars)} ${r.peak.toFixed(0)}`).join(' | '), `| raw ${row[1].raw.toFixed(0)}/${row[1].target} 3*=${f(row[1].s3)} farts ${row[1].farts.toFixed(0)}`)
}
