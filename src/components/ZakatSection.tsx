import React, { useMemo, useState } from 'react';
import { Calculator, Info, Scale } from 'lucide-react';
import { ZAKAT_ASNAF_RECIPIENTS } from '../data/discoverAndZakat';
import { ResilientImage } from './GeometricMotifs';

export function ZakatSection() {
  const [currency, setCurrency] = useState('USD');
  const [nisabBasis, setNisabBasis] = useState<'silver' | 'gold'>('silver');
  const [weightStandard, setWeightStandard] = useState<'majority' | 'hanafi'>('majority');

  // Market price inputs (transparent user-editable values so calculation never pretends live prices when unverified)
  const [goldPricePerGram, setGoldPricePerGram] = useState(85);
  const [silverPricePerGram, setSilverPricePerGram] = useState(1.05);

  // Assets
  const [goldGrams, setGoldGrams] = useState(0);
  const [silverGrams, setSilverGrams] = useState(0);
  const [cashSavings, setCashSavings] = useState(5000);
  const [businessAssets, setBusinessAssets] = useState(0);
  const [investmentsReceivables, setInvestmentsReceivables] = useState(0);
  const [shortTermDebts, setShortTermDebts] = useState(0);

  const calculation = useMemo(() => {
    const goldThresholdGrams = weightStandard === 'hanafi' ? 87.48 : 85;
    const silverThresholdGrams = weightStandard === 'hanafi' ? 612.36 : 595;

    const goldNisabValue = goldThresholdGrams * Math.max(0, goldPricePerGram);
    const silverNisabValue = silverThresholdGrams * Math.max(0, silverPricePerGram);
    const activeNisab = nisabBasis === 'gold' ? goldNisabValue : silverNisabValue;

    const goldValue = Math.max(0, goldGrams) * Math.max(0, goldPricePerGram);
    const silverValue = Math.max(0, silverGrams) * Math.max(0, silverPricePerGram);

    const grossAssets =
      goldValue +
      silverValue +
      Math.max(0, cashSavings) +
      Math.max(0, businessAssets) +
      Math.max(0, investmentsReceivables);

    const netZakatableWealth = Math.max(0, grossAssets - Math.max(0, shortTermDebts));
    const meetsNisab = netZakatableWealth >= activeNisab && activeNisab > 0;
    const zakatDue = meetsNisab ? netZakatableWealth * 0.025 : 0;

    return {
      goldThresholdGrams,
      silverThresholdGrams,
      goldNisabValue,
      silverNisabValue,
      activeNisab,
      grossAssets,
      netZakatableWealth,
      meetsNisab,
      zakatDue,
    };
  }, [
    nisabBasis,
    weightStandard,
    goldPricePerGram,
    silverPricePerGram,
    goldGrams,
    silverGrams,
    cashSavings,
    businessAssets,
    investmentsReceivables,
    shortTermDebts,
  ]);

  const fmt = (n: number) =>
    `${currency} ${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl overflow-hidden bg-[#022C22] text-[#F8F5EC] border border-[#C6A45C]/25">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#C6A45C]">Purification &amp; Social Solidarity</p>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                Zakat &amp; Sadaqah Centre
              </h1>
              <p className="text-sm text-[#D8E2DD] mt-2 leading-relaxed">
                Calculate annual Zakat (2.5% after one lunar year, Hawl) with adjustable Gold and Silver Nisab thresholds and clear scholarly explanations.
              </p>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[160px]">
            <ResilientImage
              src="/src/assets/images/zakat_charity_arch_1796816000329.jpg"
              alt="Antique brass scales, olive branches, and woven pouch"
              className="w-full h-full object-cover"
              fallbackTitle="Zakat Centre"
            />
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Calculator Inputs */}
        <div className="lg:col-span-7 rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <Calculator className="w-5 h-5 text-[#C6A45C]" />
              <span>Zakat Calculator</span>
            </h2>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Currency"
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20"
            >
              <option value="USD">USD ($)</option>
              <option value="GBP">GBP (£)</option>
              <option value="EUR">EUR (€)</option>
              <option value="INR">INR (₹)</option>
              <option value="MYR">MYR (RM)</option>
              <option value="SGD">SGD (S$)</option>
              <option value="CAD">CAD (C$)</option>
            </select>
          </div>

          {/* Nisab Method Selector */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium block">Nisab Benchmark</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setNisabBasis('silver')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                    nisabBasis === 'silver'
                      ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                      : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                  }`}
                >
                  Silver (Lower)
                </button>
                <button
                  onClick={() => setNisabBasis('gold')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                    nisabBasis === 'gold'
                      ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                      : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                  }`}
                >
                  Gold (Higher)
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium block">Gram Standard</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setWeightStandard('majority')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                    weightStandard === 'majority'
                      ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                      : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                  }`}
                >
                  85g / 595g
                </button>
                <button
                  onClick={() => setWeightStandard('hanafi')}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
                    weightStandard === 'hanafi'
                      ? 'bg-[#064E3B] text-[#FFFFFF] border-[#064E3B]'
                      : 'bg-[#F8F5EC] dark:bg-[#011F1A] border-[#064E3B]/15 dark:border-[#C6A45C]/20'
                  }`}
                >
                  87.48g / 612.36g
                </button>
              </div>
            </div>
          </div>

          {/* Local Metal Prices */}
          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-[#064E3B]/10 dark:border-[#C6A45C]/15">
            <div>
              <label className="text-xs font-medium block mb-1">
                Gold Market Price / Gram ({currency})
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={goldPricePerGram}
                onChange={(e) => setGoldPricePerGram(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">
                Silver Market Price / Gram ({currency})
              </label>
              <input
                type="number"
                min={0}
                step="0.01"
                value={silverPricePerGram}
                onChange={(e) => setSilverPricePerGram(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
          </div>

          {/* Holdings */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium block mb-1">Gold Owned (grams)</label>
              <input
                type="number"
                min={0}
                value={goldGrams}
                onChange={(e) => setGoldGrams(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Silver Owned (grams)</label>
              <input
                type="number"
                min={0}
                value={silverGrams}
                onChange={(e) => setSilverGrams(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Cash &amp; Bank Savings ({currency})</label>
              <input
                type="number"
                min={0}
                value={cashSavings}
                onChange={(e) => setCashSavings(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Eligible Business Inventory ({currency})</label>
              <input
                type="number"
                min={0}
                value={businessAssets}
                onChange={(e) => setBusinessAssets(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Liquid Investments &amp; Receivables ({currency})</label>
              <input
                type="number"
                min={0}
                value={investmentsReceivables}
                onChange={(e) => setInvestmentsReceivables(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium block mb-1">Immediate Liabilities / Debts Due ({currency})</label>
              <input
                type="number"
                min={0}
                value={shortTermDebts}
                onChange={(e) => setShortTermDebts(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/15 dark:border-[#C6A45C]/20 font-mono-tabular text-sm"
              />
            </div>
          </div>
        </div>

        {/* Summary & Scholarly Notes */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl bg-[#064E3B] text-[#FFFFFF] p-6 space-y-4">
            <p className="text-xs text-[#C6A45C]">Annual Zakat Calculation Summary (2.5%)</p>
            <div>
              <p className="text-xs text-[#D8E2DD]">Estimated Zakat Payable</p>
              <p className="font-mono-tabular text-3xl sm:text-4xl font-semibold text-[#C6A45C] mt-1">
                {fmt(calculation.zakatDue)}
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#C6A45C]/25 text-xs">
              <div className="flex justify-between">
                <span className="text-[#D8E2DD]">Gross Eligible Wealth</span>
                <span className="font-mono-tabular">{fmt(calculation.grossAssets)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D8E2DD]">Net Zakatable Wealth</span>
                <span className="font-mono-tabular">{fmt(calculation.netZakatableWealth)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#D8E2DD]">
                  Active Nisab ({nisabBasis === 'gold' ? `${calculation.goldThresholdGrams}g Gold` : `${calculation.silverThresholdGrams}g Silver`})
                </span>
                <span className="font-mono-tabular">{fmt(calculation.activeNisab)}</span>
              </div>
              <div className="flex justify-between font-semibold pt-1">
                <span>Nisab Status</span>
                <span className="text-[#C6A45C]">
                  {calculation.meetsNisab ? 'Above Nisab Threshold' : 'Below Nisab Threshold'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-3">
            <h3 className="font-semibold text-sm flex items-center gap-2">
              <Scale className="w-4 h-4 text-[#C6A45C]" />
              <span>Scholarly Assumptions &amp; Differences</span>
            </h3>
            <ul className="text-xs text-[#2D473F] dark:text-[#C5D1CC] space-y-2 leading-relaxed list-disc pl-4">
              <li>
                <strong>Gold vs Silver Nisab:</strong> Hanafi jurists generally recommend the Silver Nisab (lower threshold) for cash/mixed assets as it benefits more recipients, whereas several contemporary Shafi&apos;i, Maliki, and Hanbali scholars permit using the Gold Nisab when evaluating modern currency purchasing power.
              </li>
              <li>
                <strong>Personal Jewellery:</strong> Classical schools differ—the Hanafi school treats personal gold/silver jewellery as zakatable, while the Majority (Maliki, Shafi&apos;i, Hanbali) exempts customary personal-use jewellery.
              </li>
              <li>
                <strong>Hawl Requirement:</strong> Zakat becomes obligatory only after net wealth remains at or above Nisab for one full lunar (Hijri) year. Consult a scholar for complex equity, retirement funds, or agricultural Zakat.
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Zakat Recipients (Quran 9:60) & Sadaqah */}
      <section className="rounded-2xl bg-[#FFFFFF] dark:bg-[#022C22] border border-[#064E3B]/12 dark:border-[#C6A45C]/18 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-semibold">
              The Eight Eligible Categories of Zakat (Al-Asnaf)
            </h2>
            <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] mt-1">
              Specified directly in Surah At-Tawbah (Quran 9:60). Unlike Zakat, voluntary charity (Sadaqah) has no minimum Nisab and can be given at any time to anyone in need.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#064E3B] dark:text-[#C6A45C] font-medium">
            <Info className="w-4 h-4" />
            <span>Quran 9:60</span>
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {ZAKAT_ASNAF_RECIPIENTS.map((item) => (
            <div
              key={item.name}
              className="p-4 rounded-xl bg-[#F8F5EC] dark:bg-[#011F1A] border border-[#064E3B]/10 dark:border-[#C6A45C]/15 space-y-1.5"
            >
              <p className="font-arabic text-lg text-[#064E3B] dark:text-[#C6A45C]" dir="rtl">
                {item.arabic}
              </p>
              <p className="font-semibold text-sm">{item.name}</p>
              <p className="text-xs text-[#2D473F] dark:text-[#C5D1CC] leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
