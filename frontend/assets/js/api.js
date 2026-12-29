/**
 * Nexrole Reusable API Client
 * Supports session-based authentication, automatic CSRF token handling,
 * JSON and FormData multipart requests, and centralized error handling.
 */
(function (window) {
  "use strict";

  const STATE_CHANGING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
  let cachedCsrfToken = null;

  async function fetchCsrfToken(forceRefresh = false) {
    if (cachedCsrfToken && !forceRefresh) {
      return cachedCsrfToken;
    }
    const resp = await fetch("/api/auth/csrf-token", {
      method: "GET",
      credentials: "include",
    });
    if (!resp.ok) {
      throw new Error("Failed to obtain CSRF token.");
    }
    const data = await resp.json();
    cachedCsrfToken = data.csrf_token;
    return cachedCsrfToken;
  }

  function clearCsrfToken() {
    cachedCsrfToken = null;
  }

  async function request(method, path, options = {}) {
    const upperMethod = method.toUpperCase();
    const headers = Object.assign({}, options.headers || {});
    const fetchOptions = {
      method: upperMethod,
      credentials: "include",
      headers,
    };

    if (options.signal) {
      fetchOptions.signal = options.signal;
    }

    if (options.body instanceof FormData) {
      // Do not set Content-Type manually for FormData; browser sets boundary.
      fetchOptions.body = options.body;
    } else if (options.body !== undefined && options.body !== null) {
      headers["Content-Type"] = "application/json";
      fetchOptions.body = JSON.stringify(options.body);
    }

    if (STATE_CHANGING_METHODS.has(upperMethod)) {
      headers["X-CSRFToken"] = await fetchCsrfToken();
    }

    let response;
    try {
      response = await fetch(path, fetchOptions);
    } catch (networkErr) {
      const err = new Error("Network error. Please check your connection.");
      err.status = 0;
      err.cause = networkErr;
      throw err;
    }

    let data = null;
    const contentType = response.headers.get("Content-Type") || "";
    if (contentType.includes("application/json")) {
      try {
        data = await response.json();
      } catch (_) {
        data = null;
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        clearCsrfToken();
      }
      const message =
        (data && (data.error || data.message)) ||
        `Request failed with status ${response.status}.`;
      const err = new Error(message);
      err.status = response.status;
      err.data = data;
      throw err;
    }

    return data;
  }

  window.NexroleAPI = {
    get: (path, options) => request("GET", path, options),
    post: (path, body, options = {}) => request("POST", path, { ...options, body }),
    put: (path, body, options = {}) => request("PUT", path, { ...options, body }),
    patch: (path, body, options = {}) => request("PATCH", path, { ...options, body }),
    del: (path, options) => request("DELETE", path, options),
    fetchCsrfToken,
    clearCsrfToken,
  };
})(window);
