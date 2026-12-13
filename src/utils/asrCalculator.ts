export type MasMethod = 'bronco' | 'direct';
export type MssMethod = 'direct' | 'split';
export type ProtocolPreset = '20' | '15' | '25' | 'custom';

export interface AsrInputs {
  masMethod: MasMethod;
  broncoMin: string;
  broncoSec: string;
  broncoCorrection: string;
  directMas: string;
  mssMethod: MssMethod;
  directMss: string;
  split10m: string;
  protocol: ProtocolPreset;
  asrPct: string;
  workSec: string;
  restSec: string;
  setRestSec: string;
  sets: string;
  reps: string;
}

export interface AsrMetricRow {
  key: string;
  label: string;
  valueFormatted: string;
  unit: string;
  secondaryValue?: string;
  emphasis?: boolean;
}

export interface StepSegment {
  text: string;
  highlight?: 'primary' | 'used';
}

export interface CalculationStep {
  id: string;
  label: string;
  segments: StepSegment[];
}

export interface StepGroup {
  id: string;
  title: string;
  steps: CalculationStep[];
}

export interface AsrCalculationResult {
  valid: boolean;
  errorMessage?: string;
  mas: number;
  masMps: number;
  mss: number;
  mssMps: number;
  asr: number;
  asrMps: number;
  targetSpeed: number;
  targetSpeedMps: number;
  repDistance: number;
  totalDistance: number;
  totalLoadSec: number;
  totalDurationMin: number;
  barSegments: {
    masPercent: number;
    usedAsrPercent: number;
    remainingAsrPercent: number;
  };
  rows: AsrMetricRow[];
  stepGroups: StepGroup[];
  stepsText: string;
  copyPlanText: string;
}

export const DEFAULT_INPUTS: AsrInputs = {
  masMethod: 'bronco',
  broncoMin: '4',
  broncoSec: '20',
  broncoCorrection: '20.3',
  directMas: '18',
  mssMethod: 'direct',
  directMss: '32',
  split10m: '1.125',
  protocol: '20',
  asrPct: '20',
  workSec: '15',
  restSec: '15',
  setRestSec: '180',
  sets: '2',
  reps: '12',
};

export function parseNumericInput(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === '') {
    return NaN;
  }
  return Number(trimmed.replace(',', '.'));
}

export function formatTr(n: number, maxFractionDigits = 2): string {
  return n.toLocaleString('tr-TR', {
    maximumFractionDigits: maxFractionDigits,
  });
}

export function formatRatio(pct: number): string {
  return (pct / 100).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
}

export function calculateAsr(inputs: AsrInputs): AsrCalculationResult {
  const isBronco = inputs.masMethod === 'bronco';
  const isSplit = inputs.mssMethod === 'split';

  const minVal = parseNumericInput(inputs.broncoMin);
  const secVal = parseNumericInput(inputs.broncoSec);
  const corrVal = parseNumericInput(inputs.broncoCorrection);
  const totalBroncoSec = minVal * 60 + secVal;

  const mas = isBronco
    ? 4320 / (totalBroncoSec - corrVal)
    : parseNumericInput(inputs.directMas);

  const splitVal = parseNumericInput(inputs.split10m);
  const mss = isSplit ? 36 / splitVal : parseNumericInput(inputs.directMss);

  const pct = parseNumericInput(inputs.asrPct);
  const work = parseNumericInput(inputs.workSec);
  const rest = parseNumericInput(inputs.restSec);
  const setRest = parseNumericInput(inputs.setRestSec);
  const sets = parseNumericInput(inputs.sets);
  const reps = parseNumericInput(inputs.reps);

  const baseNumbersValid = [mas, mss, pct, work, rest, setRest, sets, reps].every(
    Number.isFinite
  );

  const broncoValid =
    !isBronco ||
    (Number.isInteger(minVal) &&
      minVal >= 0 &&
      Number.isInteger(secVal) &&
      secVal >= 0 &&
      secVal < 60 &&
      Number.isFinite(corrVal) &&
      corrVal >= 0 &&
      totalBroncoSec > corrVal);

  const valid =
    baseNumbersValid &&
    mas > 0 &&
    mss > mas &&
    pct >= 0 &&
    pct <= 100 &&
    work > 0 &&
    rest >= 0 &&
    setRest >= 0 &&
    Number.isInteger(sets) &&
    sets > 0 &&
    Number.isInteger(reps) &&
    reps > 0 &&
    broncoValid;

  if (!valid) {
    return {
      valid: false,
      errorMessage: 'Geçerli değerler girin. MSS, MAS değerinden büyük olmalıdır.',
      mas: 0,
      masMps: 0,
      mss: 0,
      mssMps: 0,
      asr: 0,
      asrMps: 0,
      targetSpeed: 0,
      targetSpeedMps: 0,
      repDistance: 0,
      totalDistance: 0,
      totalLoadSec: 0,
      totalDurationMin: 0,
      barSegments: {
        masPercent: 0,
        usedAsrPercent: 0,
        remainingAsrPercent: 0,
      },
      rows: [],
      stepGroups: [],
      stepsText: '',
      copyPlanText: '',
    };
  }

  const masMps = mas / 3.6;
  const mssMps = mss / 3.6;
  const asr = mss - mas;
  const asrMps = asr / 3.6;
  const targetSpeed = mas + (asr * pct) / 100;
  const targetSpeedMps = targetSpeed / 3.6;
  const repDistance = targetSpeedMps * work;
  const totalDistance = repDistance * sets * reps;
  const totalLoadSec = sets * reps * work;
  const elapsedSec = sets * (reps * work + (reps - 1) * rest) + (sets - 1) * setRest;
  const totalDurationMin = elapsedSec / 60;

  const masPercent = (mas / mss) * 100;
  const usedAsrPercent = (asr * pct) / mss;
  const remainingAsrPercent = (asr * (100 - pct)) / mss;

  const rows: AsrMetricRow[] = [
    {
      key: 'mas',
      label: 'MAS',
      valueFormatted: formatTr(mas),
      unit: 'km/sa',
      secondaryValue: `${formatTr(masMps)} m/sn`,
    },
    {
      key: 'mss',
      label: 'MSS',
      valueFormatted: formatTr(mss),
      unit: 'km/sa',
      secondaryValue: `${formatTr(mssMps)} m/sn`,
    },
    {
      key: 'asr',
      label: 'ASR',
      valueFormatted: formatTr(asr),
      unit: 'km/sa',
      secondaryValue: `${formatTr(asrMps)} m/sn`,
    },
    {
      key: 'targetSpeed',
      label: 'Hedef hız',
      valueFormatted: formatTr(targetSpeed),
      unit: 'km/sa',
      secondaryValue: `${formatTr(targetSpeedMps)} m/sn`,
      emphasis: true,
    },
    {
      key: 'repDistance',
      label: 'Tekrar mesafesi',
      valueFormatted: formatTr(repDistance),
      unit: 'm',
      emphasis: true,
    },
    {
      key: 'totalDistance',
      label: 'Toplam koşu mesafesi',
      valueFormatted: formatTr(totalDistance),
      unit: 'm',
      emphasis: true,
    },
    {
      key: 'totalLoad',
      label: 'Toplam yüklenme',
      valueFormatted: formatTr(totalLoadSec),
      unit: 'sn',
    },
    {
      key: 'totalDuration',
      label: 'Toplam süre*',
      valueFormatted: formatTr(totalDurationMin),
      unit: 'dk',
    },
  ];

  const stepGroups: StepGroup[] = [
    {
      id: 'mas-group',
      title: '1. MAS adım adım hesaplama',
      steps: isBronco
        ? [
            {
              id: 'mas-mps',
              label: 'MAS (m/sn)',
              segments: [
                { text: '1200 ÷ (' },
                { text: formatTr(totalBroncoSec), highlight: 'used' },
                { text: ' − ' },
                { text: formatTr(corrVal), highlight: 'used' },
                { text: ') = ' },
                { text: `${formatTr(masMps)} m/sn`, highlight: 'primary' },
              ],
            },
            {
              id: 'mas-kmh',
              label: 'MAS',
              segments: [
                { text: '1200 ÷ (' },
                { text: formatTr(totalBroncoSec), highlight: 'used' },
                { text: ' − ' },
                { text: formatTr(corrVal), highlight: 'used' },
                { text: ') × 3,6 = ' },
                { text: `${formatTr(mas)} km/sa`, highlight: 'primary' },
              ],
            },
          ]
        : [
            {
              id: 'mas-kmh',
              label: 'MAS',
              segments: [{ text: `${formatTr(mas)} km/sa`, highlight: 'primary' }],
            },
            {
              id: 'mas-mps',
              label: 'MAS (m/sn)',
              segments: [
                { text: formatTr(mas), highlight: 'used' },
                { text: ' ÷ 3,6 = ' },
                { text: `${formatTr(masMps)} m/sn`, highlight: 'primary' },
              ],
            },
          ],
    },
    {
      id: 'mss-group',
      title: '2. MSS adım adım hesaplama',
      steps: isSplit
        ? [
            {
              id: 'mss-mps',
              label: '10 m hızı',
              segments: [
                { text: '10 ÷ ' },
                { text: formatTr(splitVal, 3), highlight: 'used' },
                { text: ' = ' },
                { text: `${formatTr(mssMps)} m/sn`, highlight: 'primary' },
              ],
            },
            {
              id: 'mss-kmh',
              label: 'MSS',
              segments: [
                { text: formatTr(mssMps), highlight: 'used' },
                { text: ' × 3,6 = ' },
                { text: `${formatTr(mss)} km/sa`, highlight: 'primary' },
              ],
            },
          ]
        : [
            {
              id: 'mss-kmh',
              label: 'MSS',
              segments: [{ text: `${formatTr(mss)} km/sa`, highlight: 'primary' }],
            },
            {
              id: 'mss-mps',
              label: 'MSS (m/sn)',
              segments: [
                { text: formatTr(mss), highlight: 'used' },
                { text: ' ÷ 3,6 = ' },
                { text: `${formatTr(mssMps)} m/sn`, highlight: 'primary' },
              ],
            },
          ],
    },
    {
      id: 'asr-group',
      title: '3. ASR bulma',
      steps: [
        {
          id: 'asr-kmh',
          label: 'ASR',
          segments: [
            { text: formatTr(mss), highlight: 'used' },
            { text: ' − ' },
            { text: formatTr(mas), highlight: 'used' },
            { text: ' = ' },
            { text: `${formatTr(asr)} km/sa`, highlight: 'primary' },
          ],
        },
        {
          id: 'asr-mps',
          label: 'ASR (m/sn)',
          segments: [
            { text: formatTr(mssMps), highlight: 'used' },
            { text: ' − ' },
            { text: formatTr(masMps), highlight: 'used' },
            { text: ' = ' },
            { text: `${formatTr(asrMps)} m/sn`, highlight: 'primary' },
          ],
        },
      ],
    },
    {
      id: 'design-group',
      title: `4. %${formatTr(pct)} ASR'ye göre antrenman tasarımı`,
      steps: [
        {
          id: 'targetSpeed',
          label: 'Hedef hız',
          segments: [
            { text: formatTr(mas), highlight: 'used' },
            { text: ' + (' },
            { text: formatTr(asr), highlight: 'used' },
            { text: ' × ' },
            { text: formatRatio(pct), highlight: 'used' },
            { text: ') = ' },
            { text: `${formatTr(targetSpeed)} km/sa`, highlight: 'primary' },
            { text: ' (' },
            { text: `${formatTr(targetSpeedMps)} m/sn`, highlight: 'primary' },
            { text: ')' },
          ],
        },
        {
          id: 'repDistance',
          label: 'Tekrar mesafesi',
          segments: [
            { text: formatTr(targetSpeed), highlight: 'used' },
            { text: ' ÷ 3,6 × ' },
            { text: formatTr(work), highlight: 'used' },
            { text: ' = ' },
            { text: `${formatTr(repDistance)} m`, highlight: 'primary' },
          ],
        },
        {
          id: 'totalDistance',
          label: 'Toplam mesafe',
          segments: [
            { text: formatTr(repDistance), highlight: 'used' },
            { text: ' × ' },
            { text: String(sets), highlight: 'used' },
            { text: ' × ' },
            { text: String(reps), highlight: 'used' },
            { text: ' = ' },
            { text: `${formatTr(totalDistance)} m`, highlight: 'primary' },
          ],
        },
      ],
    },
  ];

  const stepsText = [
    ...stepGroups.flatMap((g) => [
      g.title,
      ...g.steps.map((s) => `${s.label} = ${s.segments.map((seg) => seg.text).join('')}`),
      '',
    ]),
    '*Isınma, soğuma ve her setin son tekrarından sonraki tekrar arası dinlenme hariç.',
  ].join('\n');

  const copyLines = [
    ...rows.map((r) =>
      r.secondaryValue
        ? `${r.label}: ${r.valueFormatted} ${r.unit} (${r.secondaryValue})`
        : `${r.label}: ${r.valueFormatted} ${r.unit}`
    ),
    `Şiddet: %${formatTr(pct)} ASR`,
    `${sets} set × ${reps} tekrar`,
    `Koşu: ${formatTr(work)} sn / dinlenme: ${formatTr(rest)} sn`,
    `Set arası: ${formatTr(setRest)} sn`,
  ];

  return {
    valid: true,
    mas,
    masMps,
    mss,
    mssMps,
    asr,
    asrMps,
    targetSpeed,
    targetSpeedMps,
    repDistance,
    totalDistance,
    totalLoadSec,
    totalDurationMin,
    barSegments: {
      masPercent,
      usedAsrPercent,
      remainingAsrPercent,
    },
    rows,
    stepGroups,
    stepsText,
    copyPlanText: copyLines.join('\n'),
  };
}
