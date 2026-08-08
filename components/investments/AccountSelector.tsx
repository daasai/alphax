"use client";

const ACCOUNTS = [
  { id: "rp-ai-optics", name: "AI 光模块研究组合" },
  { id: "rp-defensive", name: "防御型研究组合" },
];

export function AccountSelector({
  value,
  onChange,
}: {
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2 text-sm outline-none focus:border-primary"
    >
      {ACCOUNTS.map((a: { id: string; name: string }) => (
        <option key={a.id} value={a.id}>
          {a.name}
        </option>
      ))}
    </select>
  );
}
