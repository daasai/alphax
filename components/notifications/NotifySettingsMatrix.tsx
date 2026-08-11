"use client";

import {
  CHANNEL_LABELS,
  FREQUENCY_TOGGLES,
  PRODUCT_CATEGORIES,
  PRODUCT_SECTION,
  type NotifyChannel,
  type NotifySettings,
} from "@/lib/notifications/settings";
import { ToggleSwitch } from "./ToggleSwitch";

function ChannelHeader({ channels }: { channels: NotifyChannel[] }) {
  return (
    <div className="flex shrink-0 gap-6">
      {channels.map((c) => (
        <span
          key={c}
          className="w-9 text-center text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant"
        >
          {CHANNEL_LABELS[c]}
        </span>
      ))}
    </div>
  );
}

function SettingRow({
  id,
  label,
  description,
  channels,
  settings,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  channels: NotifyChannel[];
  settings: NotifySettings;
  onChange: (id: string, channel: NotifyChannel, value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-t border-outline-variant/60 py-3 first:border-t-0">
      <div className="min-w-0">
        <div className="text-sm font-semibold">{label}</div>
        <p className="mt-0.5 text-xs text-on-surface-variant">{description}</p>
      </div>
      <div className="flex shrink-0 gap-6 pt-0.5">
        {channels.map((channel) => (
          <span key={channel} className="flex w-9 justify-center">
            <ToggleSwitch
              checked={Boolean(settings[id]?.[channel])}
              label={`${label} · ${CHANNEL_LABELS[channel]}`}
              onChange={(value) => onChange(id, channel, value)}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * 通知设置的二维矩阵 —— 转录 §5.1 的两段式结构：
 * 频率段（每日提醒 / 每周回顾 × 邮件 · 推送）+ 产品段（6 个分类 × 推送 · 实时）。
 */
export function NotifySettingsMatrix({
  settings,
  onChange,
}: {
  settings: NotifySettings;
  onChange: (id: string, channel: NotifyChannel, value: boolean) => void;
}) {
  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold">摘要频率</h3>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              按固定节奏推送的汇总，不随行情实时触发。
            </p>
          </div>
          <ChannelHeader channels={["email", "push"]} />
        </div>
        <div className="mt-2">
          {FREQUENCY_TOGGLES.map((f) => (
            <SettingRow
              key={f.id}
              id={f.id}
              label={f.label}
              description={f.description}
              channels={f.channels}
              settings={settings}
              onChange={onChange}
            />
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-outline-variant bg-surface-container-lowest p-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold">{PRODUCT_SECTION.label}</h3>
            <p className="mt-0.5 text-xs text-on-surface-variant">
              {PRODUCT_SECTION.description}
            </p>
          </div>
          <ChannelHeader channels={["push", "realtime"]} />
        </div>
        <div className="mt-2">
          {PRODUCT_CATEGORIES.map((c) => (
            <SettingRow
              key={c.id}
              id={c.id}
              label={c.label}
              description={c.description}
              channels={c.channels}
              settings={settings}
              onChange={onChange}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
