import type {
  EvidenceStatus,
  ReviewPriority,
  ReviewStatus,
  WorkspaceStatus,
} from "@/lib/types";

const EVIDENCE: Record<EvidenceStatus, string> = {
  支持: "bg-primary-fixed text-primary",
  削弱: "bg-j-warn-bg text-j-warn",
  冲突: "bg-error-container text-error",
  证据不足: "bg-surface-container text-on-surface-variant",
  已证伪: "border border-error bg-transparent text-error",
};

const REVIEW_WF: Record<ReviewStatus, string> = {
  无需处理: "bg-surface-container text-on-surface-variant",
  待复核: "bg-j-warn-bg text-j-warn",
  复核中: "bg-primary text-on-primary",
  等待数据: "bg-secondary-container text-on-secondary-container",
  已处理: "bg-primary-fixed-dim text-primary",
  已关闭: "bg-surface-container-high text-on-surface-variant",
};

const WS: Record<WorkspaceStatus, string> = {
  草稿: "bg-secondary-container text-on-surface-variant",
  进行中: "bg-primary-fixed text-primary",
  监控中: "bg-primary-fixed-dim text-primary",
  待复核: "bg-j-warn-bg text-j-warn",
  已完成: "bg-surface-container-high text-on-surface-variant",
};

const REVIEW: Record<ReviewPriority, string> = {
  urgent: "bg-j-warn-bg text-j-warn",
  new: "bg-primary-fixed text-primary",
  data: "bg-secondary-container text-on-secondary-container",
  done: "bg-surface-container-high text-on-surface-variant",
};

export function Badge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "neutral" | "primary" | "warn" | "danger" | "ok";
}) {
  const map = {
    neutral: "bg-secondary-container text-on-secondary-container",
    primary: "bg-primary-fixed text-primary",
    warn: "bg-j-warn-bg text-j-warn",
    danger: "bg-error-container text-error",
    ok: "bg-primary-fixed-dim text-primary",
  };
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${map[tone]}`}>
      {children}
    </span>
  );
}

export function EvidenceStatusBadge({ status }: { status: EvidenceStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${EVIDENCE[status]}`}>
      {status}
    </span>
  );
}

/** @deprecated use EvidenceStatusBadge */
export function PremiseBadge({ status }: { status: EvidenceStatus }) {
  return <EvidenceStatusBadge status={status} />;
}

export function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${REVIEW_WF[status]}`}>
      {status}
    </span>
  );
}

export function WorkspaceBadge({ status }: { status: WorkspaceStatus }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${WS[status]}`}>{status}</span>;
}

export function ReviewBadge({ priority, label }: { priority: ReviewPriority; label: string }) {
  return <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${REVIEW[priority]}`}>{label}</span>;
}
