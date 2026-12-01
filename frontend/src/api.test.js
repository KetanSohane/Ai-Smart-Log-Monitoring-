import { describe, expect, it } from "vitest";
import {
  getDashboardData,
  getLogs,
  uploadLogFile,
  getRecentIncidents,
  getIncidentSummary,
} from "./services/api";

describe("API service exports", () => {
  it("exposes dashboard and log functions", () => {
    expect(getDashboardData).toBeTypeOf("function");
    expect(getLogs).toBeTypeOf("function");
    expect(uploadLogFile).toBeTypeOf("function");
  });

  it("exposes incident functions", () => {
    expect(getRecentIncidents).toBeTypeOf("function");
    expect(getIncidentSummary).toBeTypeOf("function");
  });
});
