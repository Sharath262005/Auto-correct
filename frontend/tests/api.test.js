import { describe, it } from "node:test";
import assert from "node:assert/strict";
import axios from "axios";
import api, { isRequestCanceled, getErrorMessage, resolveApiBaseUrl } from "../src/services/api.js";

describe("MedSearch frontend API helpers", () => {
  it("configures default Axios baseURL and JSON headers", () => {
    assert.equal(api.defaults.baseURL, "http://localhost:3000/api");
    assert.equal(api.defaults.headers["Content-Type"], "application/json");
  });

  it("resolves /api for same-origin production builds while respecting explicit VITE_API_URL", () => {
    assert.equal(resolveApiBaseUrl(undefined), "http://localhost:3000/api");
    assert.equal(resolveApiBaseUrl({ PROD: false }), "http://localhost:3000/api");
    assert.equal(resolveApiBaseUrl({ PROD: true }), "/api");
    assert.equal(
      resolveApiBaseUrl({ VITE_API_URL: "https://api.example.com/api", PROD: true }),
      "https://api.example.com/api"
    );
  });

  it("detects canceled Axios requests accurately", () => {
    const axiosCancel = new axios.CanceledError("canceled");
    assert.equal(isRequestCanceled(axiosCancel), true);
    assert.equal(isRequestCanceled({ code: "ERR_CANCELED" }), true);
    assert.equal(isRequestCanceled(new Error("network error")), false);
  });

  it("formats backend validation errors and offline messages cleanly", () => {
    const apiErr = {
      response: {
        data: {
          message: "Query parameter 'q' cannot be empty."
        }
      }
    };
    assert.equal(getErrorMessage(apiErr), "Query parameter 'q' cannot be empty.");

    const offlineErr = new Error("Network Error");
    assert.match(getErrorMessage(offlineErr), /Cannot reach the MedSearch backend server/);

    const fallbackErr = { response: {} };
    assert.equal(getErrorMessage(fallbackErr, "Fallback message"), "Fallback message");
  });
});
