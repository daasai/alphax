"use client";

/**
 * 组合范围筛选 —— 转录 §4 / §7 的 `All Accounts` 下拉本地化。
 * 本产品没有券商账户，范围切换的是手工维护的研究组合。
 */
export function AccountSelector({
  options,
  value,
  onChange,
  label = "组合范围",
}: {
  options: { id: string; name: string }[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-1.5 text-sm outline-none focus:border-primary"
    >
      <option value="all">全部组合</option>
      {options.map((o) => (
        <option key={o.id} value={o.id}>
          {o.name}
        </option>
      ))}
    </select>
  );
}
