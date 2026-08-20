import type { TushareRow } from "../types";

type OfficialPayload = {
  code?: number;
  msg?: string;
  data?: {
    fields: string[];
    items: Array<Array<string | number | null>>;
  };
};

function rowsFromColumnar(
  fields: string[],
  items: Array<Array<string | number | null>>,
): TushareRow[] {
  return items.map((row) => {
    const obj: TushareRow = {};
    fields.forEach((c, i) => {
      obj[c] = row[i] ?? null;
    });
    return obj;
  });
}

function rowsFromObjects(items: unknown[]): TushareRow[] {
  return items
    .filter(
      (item): item is Record<string, unknown> =>
        item != null && typeof item === "object" && !Array.isArray(item),
    )
    .map((item) => {
      const row: TushareRow = {};
      for (const [k, v] of Object.entries(item)) {
        if (v === null || typeof v === "string" || typeof v === "number") {
          row[k] = v;
        } else {
          row[k] = v == null ? null : String(v);
        }
      }
      return row;
    });
}

/** Normalize official Tushare JSON or promax variants into row objects. */
export function normalizeTusharePayload(json: unknown): {
  rows: TushareRow[];
  code?: number;
  msg?: string;
} {
  if (json == null) {
    return { rows: [] };
  }

  if (Array.isArray(json)) {
    return { rows: rowsFromObjects(json), code: 0 };
  }

  if (typeof json !== "object") {
    return { rows: [] };
  }

  const payload = json as Record<string, unknown>;

  if (Array.isArray(payload.data)) {
    const dataArr = payload.data;
    if (dataArr.length === 0) {
      return {
        rows: [],
        code: typeof payload.code === "number" ? payload.code : 0,
        msg: typeof payload.msg === "string" ? payload.msg : undefined,
      };
    }
    const first = dataArr[0];
    if (first != null && typeof first === "object" && !Array.isArray(first)) {
      return {
        rows: rowsFromObjects(dataArr),
        code: typeof payload.code === "number" ? payload.code : 0,
        msg: typeof payload.msg === "string" ? payload.msg : undefined,
      };
    }
  }

  const official = json as OfficialPayload;
  if (official.data?.fields && official.data.items) {
    return {
      rows: rowsFromColumnar(official.data.fields, official.data.items),
      code: official.code,
      msg: official.msg,
    };
  }

  if (payload.items && Array.isArray(payload.items) && Array.isArray(payload.fields)) {
    return {
      rows: rowsFromColumnar(
        payload.fields as string[],
        payload.items as Array<Array<string | number | null>>,
      ),
      code: typeof payload.code === "number" ? payload.code : 0,
      msg: typeof payload.msg === "string" ? payload.msg : undefined,
    };
  }

  return { rows: [], code: official.code, msg: official.msg };
}
