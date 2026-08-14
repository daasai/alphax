"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Check, Upload, X } from "lucide-react";
import { normalizeWeights, validateWeights } from "@/lib/portfolios";
import { useAppStore } from "@/lib/store";
import { useAskSubmit } from "@/lib/useAskSubmit";
import { ImportMethodStep } from "./ImportMethodStep";
import { ImportRowsEditor } from "./ImportRowsEditor";
import {
  CSV_PLACEHOLDER,
  SAMPLE_PORTFOLIOS,
  newRow,
  parseCsv,
  parseCsvFile,
  toHoldings,
  validateRows,
  weightSum,
  type DraftRow,
  type ImportMethod,
} from "./importSources";

const STEPS = ["选择导入方式", "录入持仓", "校验权重", "确认持仓", "完成"] as const;

export function ImportWizard({
  open,
  onClose,
  source,
}: {
  open: boolean;
  onClose: () => void;
  /** 打开入口，用于完成页给出回到原页面的措辞 */
  source?: string;
}) {
  const [step, setStep] = useState(0);
  const [method, setMethod] = useState<ImportMethod | null>(null);
  const [sampleId, setSampleId] = useState(SAMPLE_PORTFOLIOS[0].id);
  const [csvText, setCsvText] = useState("");
  const [csvErrors, setCsvErrors] = useState<string[]>([]);
  const [detectedBroker, setDetectedBroker] = useState<string | null>(null);
  const [rows, setRows] = useState<DraftRow[]>([]);
  const [name, setName] = useState("");
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const setPortfolios = useAppStore((s) => s.setPortfolios);
  const { submit, isAsking } = useAskSubmit();

  const issues = useMemo(() => validateRows(rows), [rows]);
  const weights = useMemo(() => validateWeights(toHoldings(rows)), [rows]);
  const sum = weightSum(rows);

  if (!open) return null;

  const reset = () => {
    setStep(0);
    setMethod(null);
    setCsvText("");
    setCsvErrors([]);
    setDetectedBroker(null);
    setRows([]);
    setName("");
    setCreatedId(null);
    setSaveError(null);
  };

  const close = () => {
    reset();
    onClose();
  };

  const goToInput = () => {
    if (!method) return;
    if (method === "manual") {
      setRows([newRow(), newRow(), newRow()]);
      setName("我的研究组合");
    } else if (method === "sample") {
      const sample = SAMPLE_PORTFOLIOS.find((s) => s.id === sampleId) ?? SAMPLE_PORTFOLIOS[0];
      setRows(sample.rows.map((r) => newRow({ ...r, weight: String(r.weight) })));
      setName(sample.name);
    } else {
      setRows([]);
      setName("CSV 导入组合");
    }
    setStep(1);
  };

  const applyCsv = () => {
    const parsed = parseCsv(csvText);
    setCsvErrors(parsed.errors);
    setDetectedBroker(parsed.broker ?? null);
    if (parsed.rows.length > 0) setRows(parsed.rows);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const parsed = await parseCsvFile(file);
    setCsvErrors(parsed.errors);
    setDetectedBroker(parsed.broker ?? null);
    if (parsed.rows.length > 0) {
      setRows(parsed.rows);
      setCsvText(`# 已从文件「${file.name}」读取 ${parsed.rows.length} 条持仓`);
    }
  };

  const normalize = () => {
    const normalized = normalizeWeights(toHoldings(rows));
    setRows((prev) =>
      prev.map((r, i) => ({ ...r, weight: String(normalized[i]?.weight ?? r.weight) })),
    );
  };

  /** Step 2 → 3: save to DB then show confirmation */
  const saveToDb = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      // Create portfolio
      const pRes = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() || "我的研究组合" }),
      });
      if (!pRes.ok) throw new Error(await pRes.text());
      const portfolio = await pRes.json() as { id: string };

      // Add holdings in batch
      const holdingsRes = await fetch(`/api/portfolio/${portfolio.id}/holdings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          toHoldings(rows).map((h) => ({
            tsCode: h.tsCode,
            name: h.name,
            weight: h.weight,
            quantity: h.quantity,
            referenceCost: h.referenceCost,
          })),
        ),
      });
      if (!holdingsRes.ok) throw new Error(await holdingsRes.text());

      // Refresh store from DB
      const allRes = await fetch("/api/portfolio");
      if (allRes.ok) {
        const allPortfolios = await allRes.json();
        setPortfolios(allPortfolios);
      }

      setCreatedId(portfolio.id);
      setStep(3); // go to confirmation step
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "保存失败，请重试");
    } finally {
      setIsSaving(false);
    }
  };

  /** Step 3 → 4: mark portfolio confirmed */
  const confirmHoldings = async () => {
    if (!createdId) return;
    setIsSaving(true);
    try {
      await fetch(`/api/portfolio/${createdId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isConfirmed: true }),
      });
      setStep(4); // done
    } catch {
      setStep(4); // proceed anyway
    } finally {
      setIsSaving(false);
    }
  };

  const canLeaveInput = rows.length > 0 && issues.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-inverse-surface/40 p-0 sm:items-center sm:p-6">
      <div
        role="dialog"
        aria-label="导入研究组合"
        aria-modal="true"
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-outline-variant bg-surface-container-lowest sm:rounded-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-outline-variant/60 px-5 py-4">
          <div>
            <h2 className="font-display text-lg font-bold">导入研究组合</h2>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              把你已有的持仓录进来，用于权重、暴露与情景分析——这里不发生任何交易。
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="关闭导入向导"
            className="rounded-lg p-1 text-on-surface-variant hover:text-on-surface"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>

        <ol className="flex flex-wrap gap-x-4 gap-y-1 border-b border-outline-variant/60 px-5 py-2.5 text-[11px]">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={`flex items-center gap-1.5 ${
                i === step
                  ? "font-semibold text-primary"
                  : i < step
                    ? "text-on-surface-variant"
                    : "text-outline"
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${
                  i <= step ? "bg-primary text-on-primary" : "bg-surface-container text-outline"
                }`}
              >
                {i < step ? <Check className="h-2.5 w-2.5" aria-hidden /> : i + 1}
              </span>
              {label}
            </li>
          ))}
        </ol>

        <div className="custom-scrollbar flex-1 overflow-y-auto px-5 py-4">
          {step === 0 && (
            <ImportMethodStep
              method={method}
              onSelect={setMethod}
              sampleId={sampleId}
              onSelectSample={setSampleId}
            />
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-base font-semibold">录入持仓</h3>
                <p className="mt-1 text-xs text-on-surface-variant">
                  权重按研究口径填写（合计 100%），成本与数量可稍后在投资页补充。
                </p>
              </div>

              {method === "csv" && (
                <div className="space-y-3">
                  {/* File upload */}
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wide text-on-surface-variant mb-1.5">
                      上传券商导出文件
                    </label>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-2 rounded-lg border border-dashed border-outline-variant px-4 py-2.5 text-xs text-on-surface-variant hover:border-primary/40 hover:text-primary transition-colors"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      选择 CSV 文件（东方财富、华泰、招商等）
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.txt"
                      className="sr-only"
                      onChange={handleFileUpload}
                    />
                    <p className="mt-1 text-[10px] text-outline">
                      自动识别列名；支持「证券代码/股票代码/code」等格式
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-outline">
                    <span className="flex-1 border-t border-outline-variant/40" />
                    或手动粘贴
                    <span className="flex-1 border-t border-outline-variant/40" />
                  </div>

                  {/* Paste area */}
                  <div>
                    <label
                      htmlFor="csv-input"
                      className="block text-xs font-bold uppercase tracking-wide text-on-surface-variant mb-1.5"
                    >
                      粘贴「代码,名称,权重」
                    </label>
                    <textarea
                      id="csv-input"
                      value={csvText}
                      onChange={(e) => setCsvText(e.target.value)}
                      rows={5}
                      placeholder={CSV_PLACEHOLDER}
                      className="w-full rounded-xl border border-outline-variant bg-surface-container-lowest px-3 py-2 font-mono text-xs outline-none focus:border-primary"
                    />
                    <div className="mt-2 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={applyCsv}
                        className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                      >
                        解析
                      </button>
                      <button
                        type="button"
                        onClick={() => setCsvText(CSV_PLACEHOLDER)}
                        className="text-xs text-on-surface-variant hover:text-primary"
                      >
                        填入示例格式
                      </button>
                    </div>
                  </div>

                  {detectedBroker && (
                    <p className="text-[11px] text-primary">
                      已识别格式：{detectedBroker} · 已自动映射持仓字段
                    </p>
                  )}
                  {csvErrors.length > 0 && (
                    <ul className="space-y-0.5 text-[11px] text-error">
                      {csvErrors.map((e) => (
                        <li key={e}>{e}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {rows.length > 0 ? (
                <ImportRowsEditor
                  rows={rows}
                  issues={issues}
                  onChange={(id, patch) =>
                    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
                  }
                  onAdd={() => setRows((prev) => [...prev, newRow()])}
                  onRemove={(id) => setRows((prev) => prev.filter((r) => r.id !== id))}
                />
              ) : (
                <p className="rounded-xl border border-dashed border-outline-variant px-4 py-6 text-center text-xs text-on-surface-variant">
                  先粘贴内容并点「解析」，解析结果会出现在这里，仍可逐行修改。
                </p>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-base font-semibold">校验权重</h3>
                <p className="mt-1 text-xs text-on-surface-variant">
                  权重未归一化时分析结果不可比，导入前需要先调平到 100%。
                </p>
              </div>

              <div>
                <label
                  htmlFor="portfolio-name"
                  className="block text-xs font-bold uppercase tracking-wide text-on-surface-variant"
                >
                  组合名称
                </label>
                <input
                  id="portfolio-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
                />
              </div>

              <div className="rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">
                      权重合计 {sum.toFixed(1)}% · {rows.length} 只
                    </div>
                    <p
                      className={`mt-0.5 text-xs ${
                        weights.isNormalized && !weights.hasInvalid
                          ? "text-on-surface-variant"
                          : "text-error"
                      }`}
                    >
                      {weights.message}
                    </p>
                  </div>
                  {!weights.isNormalized && (
                    <button
                      type="button"
                      onClick={normalize}
                      className="rounded-lg border border-outline-variant px-3 py-1.5 text-xs font-semibold hover:border-primary/40 hover:text-primary"
                    >
                      一键归一化
                    </button>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-xl border border-outline-variant">
                {rows.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between border-b border-outline-variant/60 px-4 py-2 text-sm last:border-b-0"
                  >
                    <span>
                      <span className="font-medium">{r.name || "—"}</span>
                      <span className="ml-2 text-xs text-on-surface-variant">{r.tsCode}</span>
                    </span>
                    <span className="tabular-nums">{Number(r.weight || 0).toFixed(1)}%</span>
                  </div>
                ))}
              </div>

              {saveError && (
                <p className="rounded-lg bg-error-container px-3 py-2 text-xs text-on-error-container">
                  {saveError}
                </p>
              )}
            </div>
          )}

          {step === 3 && createdId && (
            <div className="space-y-4">
              <div>
                <h3 className="font-display text-base font-semibold">确认这是你的真实持仓</h3>
                <p className="mt-1 text-xs text-on-surface-variant">
                  确认后，AlphaX 将基于此持仓生成判断前提复核、行业暴露分析与风险提示。不确认也可继续使用，但部分研究功能会受限。
                </p>
              </div>

              <div className="overflow-hidden rounded-xl border border-outline-variant">
                {rows.slice(0, 8).map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between border-b border-outline-variant/60 px-4 py-2.5 text-sm last:border-b-0"
                  >
                    <span>
                      <span className="font-medium">{r.name || "—"}</span>
                      <span className="ml-2 text-xs text-on-surface-variant">{r.tsCode}</span>
                    </span>
                    <span className="tabular-nums text-xs text-on-surface-variant">
                      {Number(r.weight || 0) > 0 ? `${Number(r.weight).toFixed(1)}%` : "—"}
                    </span>
                  </div>
                ))}
                {rows.length > 8 && (
                  <div className="px-4 py-2 text-xs text-on-surface-variant">
                    …及其他 {rows.length - 8} 只
                  </div>
                )}
              </div>

              <p className="text-[11px] text-on-surface-variant">
                持仓数据仅用于研究分析，不会上传至券商或触发任何交易。
              </p>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-outline-variant bg-primary-fixed px-4 py-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-primary">
                  <Check className="h-4 w-4" aria-hidden />
                  已创建「{name}」· {rows.length} 只 · 权重合计 {sum.toFixed(1)}%
                </div>
                <p className="mt-1 text-xs text-on-surface-variant">
                  该组合已保存至云端，可在投资页查看与编辑。
                  {source ? `（从${source}进入）` : ""}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Link
                  href="/investments"
                  onClick={close}
                  className="rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-on-primary"
                >
                  去投资页查看
                </Link>
                <button
                  type="button"
                  disabled={isAsking}
                  onClick={() => {
                    const list = rows.map((r) => `${r.name}(${r.tsCode}) ${r.weight}%`).join("、");
                    close();
                    void submit(`分析这个研究组合的行业与因子暴露：${list}`);
                  }}
                  className="rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold hover:border-primary/40 hover:text-primary disabled:opacity-50"
                >
                  用对话分析这个组合
                </button>
              </div>

              <p className="text-[11px] text-on-surface-variant">
                导入不构成投资建议；后续分析基于手工录入的权重，可能与你的实际账户不一致。
              </p>
              {createdId && <p className="sr-only" aria-live="polite">组合已创建，ID {createdId}</p>}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-outline-variant/60 px-5 py-3">
          <button
            type="button"
            onClick={step === 0 || step === 4 ? close : () => setStep((s) => s - 1)}
            className="rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
          >
            {step === 0 || step === 4 ? "关闭" : "上一步"}
          </button>

          {step === 0 && (
            <button
              type="button"
              disabled={!method}
              onClick={goToInput}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-40"
            >
              继续
            </button>
          )}
          {step === 1 && (
            <button
              type="button"
              disabled={!canLeaveInput}
              onClick={() => setStep(2)}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-40"
            >
              下一步：校验权重
            </button>
          )}
          {step === 2 && (
            <button
              type="button"
              disabled={!weights.isNormalized || weights.hasInvalid || issues.length > 0 || isSaving}
              onClick={saveToDb}
              className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-40"
            >
              {isSaving ? "保存中…" : "保存并确认持仓"}
            </button>
          )}
          {step === 3 && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="rounded-lg border border-outline-variant px-3 py-2 text-xs font-semibold text-on-surface-variant hover:text-on-surface"
              >
                稍后确认
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={confirmHoldings}
                className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary disabled:opacity-40"
              >
                {isSaving ? "确认中…" : "确认这是我的真实持仓"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
