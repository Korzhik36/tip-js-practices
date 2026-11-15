export class ApiError extends Error {
  constructor(message, { kind, status = null, code = null, details = null, url = null, cause } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "ApiError";
    Object.assign(this, { kind, status, code, details, url });
  }
}

function normalizeBaseUrl(baseUrl) {
  if (typeof baseUrl !== "string") throw new TypeError("baseUrl должен быть абсолютным HTTP-адресом.");
  let url;
  try { url = new URL(baseUrl); } catch { throw new TypeError("Некорректный baseUrl."); }
  if (!["http:", "https:"].includes(url.protocol) || url.search || url.hash || !url.hostname) {
    throw new TypeError("baseUrl должен быть HTTP(S)-адресом без query и hash.");
  }
  return url.href.replace(/\/+$/, "");
}

export function buildUrl(baseUrl, path, query = {}) {
  const base = normalizeBaseUrl(baseUrl);
  if (typeof path !== "string" || !path.trim() || !path.replaceAll("/", "")) {
    throw new TypeError("Требуется относительный путь.");
  }
  if (path.startsWith("http:") || path.startsWith("https:") || path.includes("?") || path.includes("#")) {
    throw new TypeError("Путь не должен содержать URL или query.");
  }
  if (!query || typeof query !== "object" || Array.isArray(query)) throw new TypeError("query должен быть объектом.");
  const url = new URL(`${base}/${path.replace(/^\/+/, "")}`);
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.href;
}

export function createApiClient({ baseUrl, fetchFn = globalThis.fetch, timeoutMs = 2000 } = {}) {
  const normalizedBase = normalizeBaseUrl(baseUrl);
  if (typeof fetchFn !== "function") throw new TypeError("fetchFn должен быть функцией.");
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0) throw new TypeError("timeoutMs должен быть положительным целым числом.");

  async function requestJson(path, { method = "GET", query = {}, body, signal, timeoutMs: requestTimeout = timeoutMs } = {}) {
    if (typeof method !== "string") throw new TypeError("Неверный HTTP-метод.");
    method = method.toUpperCase();
    if (!["GET", "POST", "PATCH", "DELETE"].includes(method)) throw new TypeError("Неподдерживаемый HTTP-метод.");
    if (method === "GET" && body !== undefined) throw new TypeError("GET не может содержать body.");
    if (!Number.isSafeInteger(requestTimeout) || requestTimeout <= 0) throw new TypeError("Неверный тайм-аут.");
    if (signal !== undefined && !(signal instanceof AbortSignal)) throw new TypeError("Неверный AbortSignal.");
    const url = buildUrl(normalizedBase, path, query);
    const headers = { Accept: "application/json" };
    const options = { method, headers };
    if (body !== undefined) {
      options.body = JSON.stringify(body);
      headers["Content-Type"] = "application/json";
    }
    const controller = new AbortController();
    options.signal = controller.signal;
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort(new DOMException("Время ожидания истекло", "TimeoutError"));
    }, requestTimeout);
    const onAbort = () => controller.abort(signal.reason);
    if (signal) {
      if (signal.aborted) onAbort();
      else signal.addEventListener("abort", onAbort, { once: true });
    }
    let response;
    try {
      try {
        response = await fetchFn(url, options);
      } catch (error) {
        if (timedOut) throw new ApiError("Превышено время ожидания запроса.", { kind: "timeout", url, cause: error });
        if (signal?.aborted || controller.signal.aborted) throw new ApiError("Запрос отменён.", { kind: "aborted", url, cause: error });
        throw new ApiError("Сетевая ошибка при обращении к API.", { kind: "network", url, cause: error });
      }
      if (!(response instanceof Response)) throw new ApiError("Неверный объект ответа сервера.", { kind: "invalid-response", url });
      if (!response.ok) {
        let payload;
        try {
          if (response.headers.get("content-type")?.toLowerCase().includes("application/json")) payload = await response.json();
        } catch { /* тело ошибки может быть невалидным; статус важнее */ }
        const error = payload?.error;
        throw new ApiError(typeof error?.message === "string" ? error.message : `Ошибка HTTP ${response.status}.`, {
          kind: "http", status: response.status, code: error?.code ?? null, details: error?.details ?? null, url,
        });
      }
      if (response.status === 204) return null;
      if (!response.headers.get("content-type")?.toLowerCase().includes("application/json")) {
        throw new ApiError("Сервер вернул не JSON.", { kind: "invalid-response", url });
      }
      try { return await response.json(); }
      catch (cause) { throw new ApiError("Некорректный JSON от сервера.", { kind: "invalid-response", url, cause }); }
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  }
  return { requestJson };
}
