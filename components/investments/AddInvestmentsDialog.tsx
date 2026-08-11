"use client";

import { useState } from "react";
import { FileUp, FileText, MessageSquare, PenLine } from "lucide-react";
import { RESEARCH_SIMULATION_LABEL } from "@/lib/uiConstants";
import { Modal } from "./Modal";

export type AddInvestmentsChoice =
  | "manual"
  | "newPortfolio"
  | "import"
  | "conversation";

const OPTIONS: {
  id: AddInvestmentsChoice;
  label: string;
  description: string;
  icon: typeof PenLine;
}[] = [
  {
    id: "manual",
    label: "逐条手工录入",
    description: "选择标的，填写研究权重与参考成本，加入当前研究组合。",
    icon: PenLine,
  },
  {
    id: "newPortfolio",
    label: "新建一个研究组合",
    description: "先建组合，再往里录入持仓；权重会实时做归一化校验。",
    icon: FileText,
  },
  {
    id: "import",
    label: "导入向导（CSV / 示例 / 手工）",
    description: "打开完整导入向导：粘贴 CSV、选示例组合或批量录入，并当场校验权重。",
    icon: FileUp,
  },
  {
    id: "conversation",
    label: "用对话描述给我",
    description: "直接用自然语言描述你想跟踪的组合，由对话来组织录入。",
    icon: MessageSquare,
  },
];

/**
 * 录入持仓向导 —— 对应转录 §11 的 `Add Your Investments`。
 * Magnifi 那一层是 Plaid 券商授权；本产品不连接券商，路径是手工 / 导入向导 / 对话。
 */
export function AddInvestmentsDialog({
  onClose,
  onContinue,
}: {
  onClose: () => void;
  onContinue: (choice: AddInvestmentsChoice) => void;
}) {
  const [choice, setChoice] = useState<AddInvestmentsChoice>("manual");

  return (
    <Modal
      title="录入你的持仓"
      description="把你正在跟踪的 A 股录入研究组合，集中查看权重、成本与回报测算。"
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-outline-variant px-4 py-1.5 text-xs font-semibold text-on-surface-variant"
          >
            取消
          </button>
          <button
            type="button"
            onClick={() => onContinue(choice)}
            className="rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary"
          >
            继续
          </button>
        </>
      }
    >
      <ul className="space-y-2">
        {OPTIONS.map((o) => {
          const Icon = o.icon;
          return (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => setChoice(o.id)}
                aria-pressed={choice === o.id}
                className={`flex w-full items-start gap-3 rounded-xl border px-3 py-3 text-left ${
                  choice === o.id
                    ? "border-primary/50 bg-primary-fixed/40"
                    : "border-outline-variant hover:bg-surface-container-low"
                }`}
              >
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="block text-sm font-semibold">{o.label}</span>
                  <span className="block text-xs text-on-surface-variant">
                    {o.description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-4 text-[11px] leading-relaxed text-on-surface-variant">
        {RESEARCH_SIMULATION_LABEL}。数据只保存在本机浏览器，不会上传，也不需要任何券商凭证。
      </p>
    </Modal>
  );
}
