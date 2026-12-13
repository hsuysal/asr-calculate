import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  AsrInputs,
  DEFAULT_INPUTS,
  ProtocolPreset,
  calculateAsr,
  formatTr,
} from './utils/asrCalculator';

export default function App() {
  const [inputs, setInputs] = useState<AsrInputs>(DEFAULT_INPUTS);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'fallback'>('idle');

  const result = useMemo(() => calculateAsr(inputs), [inputs]);

  const updateField = <K extends keyof AsrInputs>(field: K, value: AsrInputs[K]) => {
    setCopyStatus('idle');
    setInputs((prev) => {
      const next: AsrInputs = { ...prev, [field]: value };
      if (
        field === 'asrPct' ||
        field === 'workSec' ||
        field === 'restSec' ||
        field === 'sets' ||
        field === 'reps'
      ) {
        next.protocol = 'custom';
      }
      return next;
    });
  };

  const handleProtocolChange = (protocol: ProtocolPreset) => {
    setCopyStatus('idle');
    if (protocol === 'custom') {
      setInputs((prev) => ({ ...prev, protocol: 'custom' }));
      return;
    }
    setInputs((prev) => ({
      ...prev,
      protocol,
      asrPct: protocol,
      workSec: '15',
      restSec: '15',
      sets: protocol === '20' ? '2' : '1',
      reps: protocol === '20' ? '12' : '20',
    }));
  };

  const handleReset = () => {
    setCopyStatus('idle');
    setInputs(DEFAULT_INPUTS);
  };

  const handleCopy = async () => {
    if (!result.valid) return;
    try {
      await navigator.clipboard.writeText(result.copyPlanText);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('fallback');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const inputClass =
    'mt-1.5 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-slate-900 transition-colors focus:border-[#176b5b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176b5b]/30';

  const selectClass =
    'mt-1.5 w-full min-h-[44px] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-[#176b5b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176b5b]/30';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Bar: 3-zone contract */}
      <header className="no-print border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          <a
            href="#top"
            className="text-base font-bold tracking-tight text-[#123b40] whitespace-nowrap shrink-0"
          >
            ASR Antrenman Hesaplayıcısı
          </a>

          <nav
            aria-label="Sayfa bölümleri"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a
              href="#test-sonuclari"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Test sonuçları
            </a>
            <a
              href="#recete"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Antrenman reçetesi
            </a>
            <a
              href="#sonuclar"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Hesaplama sonuçları
            </a>
            <a
              href="#bilimsel-notlar"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Bilimsel notlar
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#123b40] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#176b5b] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176b5b]/50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              Yazdır / PDF
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
        {/* Compact Header Band */}
        <div className="mb-6 rounded-xl bg-[#123b40] px-6 py-6 text-white sm:px-8 print:bg-white print:text-slate-900 print:px-0 print:py-2 print:border-b print:border-slate-300 print:rounded-none">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl text-balance">
            ASR Antrenman Hesaplayıcısı
          </h1>
          <p className="mt-1.5 text-sm text-slate-200 sm:text-base no-print">
            Bronco testinden bireyselleştirilmiş interval antrenmanına
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-300 no-print">
            <span>Anaerobik Hız Rezervi</span>
            <span aria-hidden="true">·</span>
            <span>MAS &amp; MSS Kalibrasyonu</span>
            <span aria-hidden="true">·</span>
            <span>Bireyselleştirilmiş Koşu Mesafesi</span>
          </div>
        </div>

        {/* Asymmetric Split Workspace */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Inputs */}
          <div className="space-y-6 lg:col-span-5">
            {/* 1. Test sonuçları */}
            <section
              id="test-sonuclari"
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 print-break-avoid"
            >
              <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  1. Test sonuçları
                </h2>
                <button
                  type="button"
                  onClick={handleReset}
                  className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176b5b]/40 rounded px-1.5 py-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Sıfırla
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="method"
                    className="block text-sm font-medium text-slate-700"
                  >
                    MAS belirleme yöntemi
                  </label>
                  <select
                    id="method"
                    value={inputs.masMethod}
                    onChange={(e) =>
                      updateField('masMethod', e.target.value as AsrInputs['masMethod'])
                    }
                    className={selectClass}
                  >
                    <option value="bronco">Bronco testi</option>
                    <option value="direct">MAS değerini doğrudan gir</option>
                  </select>
                </div>

                {inputs.masMethod === 'bronco' ? (
                  <div className="space-y-3 rounded-lg bg-slate-50 p-3.5 border border-slate-200/80">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="min"
                          className="block text-xs font-medium text-slate-700"
                        >
                          Dakika
                        </label>
                        <input
                          id="min"
                          type="number"
                          min={0}
                          step={1}
                          value={inputs.broncoMin}
                          onChange={(e) => updateField('broncoMin', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="sec"
                          className="block text-xs font-medium text-slate-700"
                        >
                          Saniye
                        </label>
                        <input
                          id="sec"
                          type="number"
                          min={0}
                          max={59}
                          step={1}
                          value={inputs.broncoSec}
                          onChange={(e) => updateField('broncoSec', e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="corr"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Bronco düzeltmesi (sn)
                      </label>
                      <input
                        id="corr"
                        type="number"
                        min={0}
                        step={0.1}
                        value={inputs.broncoCorrection}
                        onChange={(e) => updateField('broncoCorrection', e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600">
                      20,3 sn örnek düzeltme faktörüdür; tüm sporcular için geçerli değildir.
                      Düzeltmesiz ortalama mekik hızı için 0 girin.
                    </p>
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="mas"
                      className="block text-sm font-medium text-slate-700"
                    >
                      MAS (km/sa)
                    </label>
                    <input
                      id="mas"
                      type="number"
                      min={0.1}
                      step={0.1}
                      value={inputs.directMas}
                      onChange={(e) => updateField('directMas', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100 space-y-3">
                  <div>
                    <label
                      htmlFor="sm"
                      className="block text-sm font-medium text-slate-700"
                    >
                      MSS belirleme yöntemi
                    </label>
                    <select
                      id="sm"
                      value={inputs.mssMethod}
                      onChange={(e) =>
                        updateField('mssMethod', e.target.value as AsrInputs['mssMethod'])
                      }
                      className={selectClass}
                    >
                      <option value="direct">MSS (km/sa) gir</option>
                      <option value="split">10 m ara mesafe süresinden hesapla</option>
                    </select>
                  </div>

                  {inputs.mssMethod === 'direct' ? (
                    <div>
                      <label
                        htmlFor="mss"
                        className="block text-sm font-medium text-slate-700"
                      >
                        MSS (km/sa)
                      </label>
                      <input
                        id="mss"
                        type="number"
                        min={0.1}
                        step={0.1}
                        value={inputs.directMss}
                        onChange={(e) => updateField('directMss', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="split"
                        className="block text-sm font-medium text-slate-700"
                      >
                        En hızlı 10 m süresi (sn)
                      </label>
                      <input
                        id="split"
                        type="number"
                        min={0.01}
                        step={0.001}
                        value={inputs.split10m}
                        onChange={(e) => updateField('split10m', e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* 2. Antrenman reçetesi */}
            <section
              id="recete"
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 print-break-avoid"
            >
              <div className="mb-4 border-b border-slate-100 pb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  2. Antrenman reçetesi
                </h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="protocol"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Örnek protokol
                  </label>
                  <select
                    id="protocol"
                    value={inputs.protocol}
                    onChange={(e) =>
                      handleProtocolChange(e.target.value as ProtocolPreset)
                    }
                    className={selectClass}
                  >
                    <option value="20">%20 ASR · 15/15 sn · 2 × 12</option>
                    <option value="15">%15 ASR · 15/15 sn · 20 tekrar</option>
                    <option value="25">%25 ASR · 15/15 sn · 20 tekrar</option>
                    <option value="custom">Özel protokol</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="pct"
                      className="block text-xs font-medium text-slate-700"
                    >
                      ASR şiddeti (%)
                    </label>
                    <input
                      id="pct"
                      type="number"
                      min={0}
                      max={100}
                      value={inputs.asrPct}
                      onChange={(e) => updateField('asrPct', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="work"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Koşu (sn)
                    </label>
                    <input
                      id="work"
                      type="number"
                      min={1}
                      value={inputs.workSec}
                      onChange={(e) => updateField('workSec', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="rest"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Dinlenme (sn)
                    </label>
                    <input
                      id="rest"
                      type="number"
                      min={0}
                      value={inputs.restSec}
                      onChange={(e) => updateField('restSec', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sr"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Set arası (sn)
                    </label>
                    <input
                      id="sr"
                      type="number"
                      min={0}
                      value={inputs.setRestSec}
                      onChange={(e) => updateField('setRestSec', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="sets"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Set sayısı
                    </label>
                    <input
                      id="sets"
                      type="number"
                      min={1}
                      step={1}
                      value={inputs.sets}
                      onChange={(e) => updateField('sets', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="reps"
                      className="block text-xs font-medium text-slate-700"
                    >
                      Tekrar / set
                    </label>
                    <input
                      id="reps"
                      type="number"
                      min={1}
                      step={1}
                      value={inputs.reps}
                      onChange={(e) => updateField('reps', e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-slate-600">
                  Set arası 180 sn düzenlenebilir örnek değerdir; orijinal araştırma
                  protokolünün doğrulanmış süresi olarak sunulmamaktadır.
                </p>
              </div>
            </section>
          </div>

          {/* Right Column: Results & Scientific Notes */}
          <div className="space-y-6 lg:col-span-7">
            <section
              id="sonuclar"
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 print-break-avoid"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  3. Hesaplama sonuçları
                </h2>
                {result.valid && (
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    %{formatTr(Number(inputs.asrPct.replace(',', '.')))} ASR · {inputs.sets} set × {inputs.reps} tekrar
                  </span>
                )}
              </div>

              {!result.valid ? (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-red-700"
                    aria-hidden="true"
                  />
                  <span>{result.errorMessage}</span>
                </div>
              ) : (
                <div aria-live="polite" className="space-y-6">
                  {/* 8 Metric Cards */}
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {result.rows.map((row) => (
                      <div
                        key={row.key}
                        className={`rounded-lg border p-3.5 ${
                          row.emphasis
                            ? 'border-[#176b5b]/35 bg-[#f0f6f4]'
                            : 'border-slate-200 bg-slate-50/70'
                        }`}
                      >
                        <div className="text-xs font-medium text-slate-600">
                          {row.label}
                        </div>
                        <div className="mt-1.5 flex items-baseline gap-1">
                          <span
                            className={`text-xl font-bold font-mono tabular-nums sm:text-2xl ${
                              row.emphasis ? 'text-slate-950' : 'text-[#125e50]'
                            }`}
                          >
                            {row.valueFormatted}
                          </span>
                          <span className="text-xs font-mono text-slate-500">
                            {row.unit}
                          </span>
                        </div>
                        {row.secondaryValue && (
                          <div className="mt-0.5 text-xs font-semibold font-mono tabular-nums text-slate-700">
                            {row.secondaryValue}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Speed Reserve Spectrum Bar */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="font-medium text-slate-700">
                        Hız spektrumu dağılımı (0 – {formatTr(result.mss)} km/sa)
                      </span>
                      <span className="font-mono tabular-nums text-slate-500">
                        Hedef: {formatTr(result.targetSpeed)} km/sa
                      </span>
                    </div>
                    <div
                      className="flex h-8 w-full overflow-hidden rounded-lg border border-slate-200"
                      role="img"
                      aria-label={`MAS ${formatTr(result.mas)} km/sa, kullanılan ASR ${formatTr(result.targetSpeed - result.mas)} km/sa, kalan ASR ${formatTr(result.mss - result.targetSpeed)} km/sa`}
                    >
                      <div
                        style={{ width: `${result.barSegments.masPercent}%` }}
                        className="flex items-center justify-center overflow-hidden bg-[#176b5b] px-1 text-xs font-medium text-white whitespace-nowrap"
                      >
                        MAS
                      </div>
                      <div
                        style={{ width: `${result.barSegments.usedAsrPercent}%` }}
                        className="flex items-center justify-center overflow-hidden bg-[#d65a36] text-xs font-medium text-white whitespace-nowrap"
                      />
                      <div
                        style={{ width: `${result.barSegments.remainingAsrPercent}%` }}
                        className="flex items-center justify-center overflow-hidden bg-[#e8c9bf] text-xs font-medium text-slate-700 whitespace-nowrap"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-xs bg-[#176b5b]"
                          aria-hidden="true"
                        />
                        Yeşil: MAS ({formatTr(result.mas)} km/sa)
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-xs bg-[#d65a36]"
                          aria-hidden="true"
                        />
                        Turuncu: kullanılan ASR
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-xs bg-[#e8c9bf]"
                          aria-hidden="true"
                        />
                        Açık renk: kalan ASR
                      </span>
                    </div>
                  </div>

                  {/* Step-by-step calculation */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-slate-900">
                        Adım adım hesaplama
                      </h3>
                      <span className="text-xs text-slate-500">
                        Koyu değerler hesaplamada ve sahada kullanılan asıl değerlerdir
                      </span>
                    </div>
                    <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50 p-4">
                      {result.stepGroups.map((group, groupIdx) => (
                        <div
                          key={group.id}
                          className={groupIdx === 0 ? 'pb-3.5' : 'py-3.5 last:pb-0'}
                        >
                          <h4 className="mb-2 font-sans text-xs font-semibold text-[#123b40]">
                            {group.title}
                          </h4>
                          <div className="space-y-1.5 font-mono tabular-nums text-xs leading-relaxed text-slate-600 sm:text-sm">
                            {group.steps.map((step) => (
                              <div
                                key={step.id}
                                className="flex flex-wrap items-baseline gap-x-1.5"
                              >
                                <span className="font-semibold text-slate-900">
                                  {step.label}
                                </span>
                                <span className="text-slate-500">=</span>
                                <span className="break-words">
                                  {step.segments.map((seg, idx) => (
                                    <span
                                      key={idx}
                                      className={
                                        seg.highlight === 'primary'
                                          ? 'font-bold text-slate-950'
                                          : seg.highlight === 'used'
                                            ? 'font-semibold text-slate-800'
                                            : 'text-slate-600'
                                      }
                                    >
                                      {seg.text}
                                    </span>
                                  ))}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                      <p className="mt-3 pt-3 font-sans text-xs text-slate-500">
                        *Isınma, soğuma ve her setin son tekrarından sonraki tekrar
                        arası dinlenme hariç.
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="no-print space-y-3 pt-1">
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={handleCopy}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#176b5b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#125e50] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176b5b]/50 whitespace-nowrap cursor-pointer"
                      >
                        {copyStatus === 'copied' ? (
                          <>
                            <Check className="h-4 w-4" aria-hidden="true" />
                            Plan kopyalandı
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            Antrenman planını kopyala
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176b5b]/40 whitespace-nowrap cursor-pointer"
                      >
                        <Printer className="h-4 w-4" aria-hidden="true" />
                        Yazdır / PDF olarak kaydet
                      </button>
                    </div>

                    <div role="status" className="text-xs text-slate-600">
                      {copyStatus === 'copied' && 'Plan panoya kopyalandı.'}
                      {copyStatus === 'fallback' && (
                        <div className="space-y-1.5 pt-1">
                          <textarea
                            readOnly
                            value={result.copyPlanText}
                            onFocus={(e) => e.currentTarget.select()}
                            rows={6}
                            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-2.5 font-mono text-xs text-slate-800"
                          />
                          <p>Metni seçip kopyalayabilirsiniz.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* 4. Bilimsel notlar */}
            <section
              id="bilimsel-notlar"
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 print-break-avoid"
            >
              <h2 className="mb-3 text-base font-semibold text-slate-900">
                Bilimsel notlar
              </h2>
              <p className="text-sm leading-relaxed text-slate-600">
                Bronco ve 10 m ara mesafe hızı, MAS ve MSS için tahmin yöntemleridir.
                Hesaplanan mesafe hedef ortalama hıza dayanır; hızlanma ve yavaşlama
                etkilerini ayrıca değerlendirin. Her şiddet ve süre kombinasyonu
                uygulanabilir değildir.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                <span className="font-medium text-slate-700">Okuma:</span>
                <a
                  href="https://doi.org/10.1007/s40279-021-01523-9"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#176b5b] hover:underline underline-offset-4"
                >
                  Sandford ve ark.
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <span className="text-slate-400" aria-hidden="true">
                  ·
                </span>
                <a
                  href="https://doi.org/10.52082/jssm.2023.760"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#176b5b] hover:underline underline-offset-4"
                >
                  %20 ASR çalışması
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
