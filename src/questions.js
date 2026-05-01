/**
 * BANT Questions
 * visualHint   → fragment group to highlight (CSS class on #scene-fragments)
 * medallion    → if true, triggers the architect medallion reveal after answer
 */
export const QUESTIONS = [
  {
    id: 'N',
    label: '01 / NEED',
    text: 'Jaký je váš největší digitální problém?',
    visualHint: 'hint-need',
    medallion: false,
    opts: [
      { key: 'A', label: 'Potřebuji kompletní audit systému',     score: 2 },
      { key: 'B', label: 'Web nepřivádí kvalitní zákazníky',      score: 2 },
      { key: 'C', label: 'Reklamy nekonvertují ani nerostou',     score: 2 },
      { key: 'D', label: 'Brand nevypadá důvěryhodně a prémiově', score: 1 },
    ],
  },
  {
    id: 'T',
    label: '02 / TIMING',
    text: 'Kdy plánujete zahájit spolupráci?',
    visualHint: 'hint-timing',
    medallion: false,
    opts: [
      { key: 'A', label: 'Pouze průzkum trhu',  score: 0 },
      { key: 'B', label: 'Za 1–3 měsíce',       score: 1 },
      { key: 'C', label: 'Do 30 dnů',            score: 2 },
      { key: 'D', label: 'Situace je urgentní',  score: 3 },
    ],
  },
  {
    id: 'A',
    label: '03 / AUTHORITY',
    text: 'Jaká je vaše role v rozhodovacím procesu?',
    visualHint: 'hint-authority',
    medallion: true,   // ← triggers architect medallion reveal
    opts: [
      { key: 'A', label: 'Vykonávám rozhodnutí, netvořím je',  score: 0 },
      { key: 'B', label: 'Spolupodílím se na rozhodnutí',      score: 1 },
      { key: 'C', label: 'Konzultuji s vedením',               score: 2 },
      { key: 'D', label: 'Rozhoduji samostatně',               score: 3 },
    ],
  },
  {
    id: 'B',
    label: '04 / BUDGET',
    text: 'Jaký je váš měsíční marketingový rozpočet?',
    visualHint: 'hint-budget',
    medallion: false,
    goldTrigger: 'D',
    opts: [
      { key: 'A', label: 'Do 50 000 Kč / měsíc',         score: 0 },
      { key: 'B', label: '50 000 – 150 000 Kč / měsíc',  score: 1 },
      { key: 'C', label: '150 000 – 750 000 Kč / měsíc', score: 2 },
      { key: 'D', label: '750 000+ Kč / měsíc',          score: 3 },
    ],
  },
]

export const MAX_SCORE         = QUESTIONS.reduce((s, q) => s + Math.max(...q.opts.map(o => o.score)), 0)
export const QUALIFY_THRESHOLD = 6