"use client";

/**
 * 通知开关。
 *
 * 转录 §5.4 记录 Magnifi 的开关是无语义自定义元素——DOM 里既没有 checkbox 也没有
 * role="switch"，开关状态无法从属性读出。这里有意做得更好：原生 button + role="switch"
 * + aria-checked，键盘可达，屏幕阅读器与自动化都能读出当前状态。
 */
export function ToggleSwitch({
  checked,
  label,
  onChange,
}: {
  checked: boolean;
  label: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        checked
          ? "border-primary bg-primary"
          : "border-outline-variant bg-surface-container-high"
      }`}
    >
      <span
        aria-hidden
        className={`inline-block h-3.5 w-3.5 rounded-full bg-surface-container-lowest transition-transform ${
          checked ? "translate-x-[1.15rem]" : "translate-x-[0.15rem]"
        }`}
      />
    </button>
  );
}
