import { Buffer } from "buffer";

const processPolyfill = {
  env: { NODE_ENV: "development" },
  nextTick: function (fn: Function, ...args: any[]) {
    setTimeout(() => fn(...args), 0);
  },
  browser: true,
  version: "",
  versions: {},
  platform: "browser",
  on: () => {},
  addListener: () => {},
  removeListener: () => {},
  emit: () => {},
  cwd: () => "/",
};

if (typeof window !== "undefined") {
  (window as any).Buffer = (window as any).Buffer || Buffer;
  (window as any).process = (window as any).process || processPolyfill;
  (window as any).global = (window as any).global || window;
}

(globalThis as any).Buffer = (globalThis as any).Buffer || Buffer;
(globalThis as any).process = (globalThis as any).process || processPolyfill;
(globalThis as any).global = (globalThis as any).global || globalThis;
