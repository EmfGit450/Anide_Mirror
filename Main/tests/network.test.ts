/*
  14 pass
  0 fail
  17 expect() calls
*/

//@ts-ignore
import { describe, it, expect } from "bun:test";
import { Network } from "../ts/network.ts";
import type { Connection, Layer } from "../ts/network.ts";

// ConnectionType and ActivationType are non-exported `const enum`s,
// so we use their raw numeric values (enums are inlined at compile time).
// ConnectionType: Dense = 100, ResidualPad = 101, ResidualTransform = 102
// ActivationType: Linear = 1, ...
const Dense = 100 as Connection["type"];
const ResidualPad = 101 as Connection["type"];
const ResidualTransform = 102 as Connection["type"];
const ActivationLinear = 1 as Layer["activation"];

function layer(shape: number[] = [1, 1, 1]): Layer {
  return { activation: ActivationLinear, shape };
}

describe("Network", () => {
  describe("initial state", () => {
    it("starts with zero layers", () => {
      const net = new Network();
      expect(net.layerCount).toBe(0);
    });

    it("starts with zero connections of each type", () => {
      const net = new Network();
      expect(net.connectionCount).toEqual({
        dense: 0,
        residualPad: 0,
        residualTransform: 0,
      });
    });
  });

  describe("addLayer", () => {
    it("increments layerCount", () => {
      const net = new Network();
      net.addLayer(layer());
      expect(net.layerCount).toBe(1);

      net.addLayer(layer([2, 3, 4]));
      expect(net.layerCount).toBe(2);
    });

    it("emits addLayer event with the layer payload", () => {
      const net = new Network();
      const received: Layer[] = [];
      net.on("addLayer", (l) => received.push(l));

      const l1 = layer([1, 2, 3]);
      const l2 = layer([4, 5, 6]);
      net.addLayer(l1);
      net.addLayer(l2);

      expect(received).toEqual([l1, l2]);
    });

    it("supports multiple listeners and invokes them in order", () => {
      const net = new Network();
      const calls: string[] = [];
      net.on("addLayer", () => calls.push("first"));
      net.on("addLayer", () => calls.push("second"));

      net.addLayer(layer());
      expect(calls).toEqual(["first", "second"]);
    });
  });

  describe("addConnection", () => {
    it("increments dense count for Dense connections", () => {
      const net = new Network();
      const a = layer();
      const b = layer();
      net.addConnection({ type: Dense, input: a, output: b });

      expect(net.connectionCount).toEqual({
        dense: 1,
        residualPad: 0,
        residualTransform: 0,
      });
    });

    it("increments residualPad count for ResidualPad connections", () => {
      const net = new Network();
      const a = layer();
      const b = layer();
      net.addConnection({ type: ResidualPad, input: a, output: b });

      expect(net.connectionCount).toEqual({
        dense: 0,
        residualPad: 1,
        residualTransform: 0,
      });
    });

    it("increments residualTransform count for ResidualTransform connections", () => {
      const net = new Network();
      const a = layer();
      const b = layer();
      net.addConnection({ type: ResidualTransform, input: a, output: b });

      expect(net.connectionCount).toEqual({
        dense: 0,
        residualPad: 0,
        residualTransform: 1,
      });
    });

    it("tracks mixed connection types independently", () => {
      const net = new Network();
      const a = layer();
      const b = layer();

      net.addConnection({ type: Dense, input: a, output: b });
      net.addConnection({ type: Dense, input: a, output: b });
      net.addConnection({ type: ResidualPad, input: a, output: b });
      net.addConnection({ type: ResidualTransform, input: a, output: b });
      net.addConnection({ type: ResidualTransform, input: a, output: b });
      net.addConnection({ type: ResidualTransform, input: a, output: b });

      expect(net.connectionCount).toEqual({
        dense: 2,
        residualPad: 1,
        residualTransform: 3,
      });
    });

    it("emits addConnection event with the connection payload", () => {
      const net = new Network();
      const received: Connection[] = [];
      net.on("addConnection", (c) => received.push(c));

      const a = layer();
      const b = layer();
      const conn: Connection = { type: Dense, input: a, output: b };
      net.addConnection(conn);

      expect(received).toEqual([conn]);
    });

    it("supports multiple listeners and invokes them in order", () => {
      const net = new Network();
      const calls: string[] = [];
      net.on("addConnection", () => calls.push("x"));
      net.on("addConnection", () => calls.push("y"));

      const a = layer();
      net.addConnection({ type: Dense, input: a, output: a });
      expect(calls).toEqual(["x", "y"]);
    });
  });

  describe("event isolation", () => {
    it("does not fire connection listeners on addLayer", () => {
      const net = new Network();
      const connEvents: Connection[] = [];
      net.on("addConnection", (c) => connEvents.push(c));

      net.addLayer(layer());
      expect(connEvents).toEqual([]);
    });

    it("does not fire layer listeners on addConnection", () => {
      const net = new Network();
      const layerEvents: Layer[] = [];
      net.on("addLayer", (l) => layerEvents.push(l));

      const a = layer();
      net.addConnection({ type: Dense, input: a, output: a });
      expect(layerEvents).toEqual([]);
    });

    it("keeps layer and connection event streams independent", () => {
      const net = new Network();
      const layerEvents: Layer[] = [];
      const connEvents: Connection[] = [];

      net.on("addLayer", (l) => layerEvents.push(l));
      net.on("addConnection", (c) => connEvents.push(c));

      const a = layer();
      const b = layer();
      net.addLayer(a);
      net.addConnection({ type: Dense, input: a, output: b });
      net.addLayer(b);

      expect(layerEvents).toEqual([a, b]);
      expect(connEvents.length).toBe(1);
      expect(connEvents[0].type).toBe(100);
    });
  });
});
