import { afterEach, describe, expect, it, vi } from "vitest";
import { getDashboardEntryPath, isLocalDashboardHost } from "./host-mode";

afterEach(() => {
  vi.unstubAllGlobals();
  delete (window as Window & { __TOKENTRACKER_RUNTIME_CONFIG__?: unknown }).__TOKENTRACKER_RUNTIME_CONFIG__;
});

describe("isLocalDashboardHost", () => {
  it.each([
    "localhost",
    "127.0.0.1",
    "::1",
    "[::1]",
    "macmini.mouriya.lan",
    "macmini.hb.lan",
    "tokentracker.int.237575.xyz",
    "100.85.126.69",
    "192.168.1.220",
    "10.0.0.5",
    "172.16.1.10",
    "100.64.0.1",
    "100.127.255.254",
  ])("treats %s as a local dashboard host", (hostname) => {
    vi.stubGlobal("window", { location: { hostname } });
    expect(isLocalDashboardHost()).toBe(true);
    expect(getDashboardEntryPath()).toBe("/");
  });

  it("treats any host with injected runtime config as local", () => {
    vi.stubGlobal("window", {
      location: { hostname: "custom.example.internal" },
      __TOKENTRACKER_RUNTIME_CONFIG__: { baseUrl: "https://srctyff5.us-east.insforge.app" },
    });
    expect(isLocalDashboardHost()).toBe(true);
  });

  it.each([
    "www.tokentracker.cc",
    "tokentracker.cc",
    "preview.example.test",
    "100.63.255.255",
    "100.128.0.1",
    "172.32.0.1",
    "8.8.8.8",
    "mouriya.lan.evil.test",
    "int.237575.xyz.evil.test",
  ])("does not treat %s as a local dashboard host", (hostname) => {
    vi.stubGlobal("window", { location: { hostname } });
    expect(isLocalDashboardHost()).toBe(false);
    expect(getDashboardEntryPath()).toBe("/dashboard");
  });
});
