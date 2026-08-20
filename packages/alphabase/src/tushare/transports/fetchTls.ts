async function fetchWithTlsOption(
  url: string,
  init: RequestInit,
  tlsInsecure: boolean,
): Promise<Response> {
  if (!tlsInsecure) {
    return fetch(url, init);
  }
  const prev = process.env.NODE_TLS_REJECT_UNAUTHORIZED;
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
  try {
    return await fetch(url, init);
  } finally {
    if (prev === undefined) {
      delete process.env.NODE_TLS_REJECT_UNAUTHORIZED;
    } else {
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = prev;
    }
  }
}

export { fetchWithTlsOption };
