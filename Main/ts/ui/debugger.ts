/*
  This file is where the debugger ui is defined.
  debugger is a panel showing performance,
  api, and other stuff
*/

import { gsap } from "gsap";


import { type Engine } from "@babylonjs/core/Engines/engine";
import { type WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";


import { createButton } from "./button";


interface DebuggerUIConfig {
  rootSelector: string;

  bjsEngine: Engine | WebGPUEngine;
}

export class DebuggerUI {
  toggled: boolean;

  constructor(config: DebuggerUIConfig) {
    //Init Start
    this.toggled = true;

    const root = document.querySelector(config.rootSelector) as HTMLElement;

    const debuggerTop = document.createElement("div");
    debuggerTop.classList.add("debugger-top");

    const performance = document.createElement("div");
    performance.classList.add("performance");

    const performanceLabel = document.createElement("div");
    performanceLabel.classList.add("label");
    performanceLabel.textContent = "Performance";

    // Values updated by editor.js
    const fpsValue = document.createElement("div");
    fpsValue.setAttribute("id", "debugger-fps");
    fpsValue.classList.add("value");
    fpsValue.innerHTML = "00&nbsp;fps";

    const frameTimeValue = document.createElement("div");
    frameTimeValue.setAttribute("id", "debugger-deltaFrameTime");
    frameTimeValue.classList.add("value");
    frameTimeValue.innerHTML = "∆&nbsp;00.00&nbsp;ms";

    performance.append(performanceLabel, fpsValue, frameTimeValue);

    const debugToggleBtn = createButton(`
      <svg viewBox="0 0 32 32" stroke="#000" fill="none">
        <rect x="3.4" y="3.4" width="25.2" height="25.2" rx="2.7" stroke-width="1.6"/>
        <rect x="16" y="3.4" width="12.6" height="12.6" rx="2.7" stroke-width="1.6"/>
      </svg>
    `).button;
    debugToggleBtn.setAttribute("id", "debugger-toggle-btn")

    debuggerTop.append(performance, debugToggleBtn);

    const debuggerBody = document.createElement("div");
    debuggerBody.classList.add("debugger-body");

    const api = document.createElement("div");
    api.classList.add("API");

    const apiLabel = document.createElement("div");
    apiLabel.classList.add("label");
    apiLabel.textContent = "API";

    const apiValue = document.createElement("div");
    apiValue.setAttribute("id", "debugger-api");
    apiValue.classList.add("value");

    api.append(apiLabel, apiValue);

    debuggerBody.append(api);

    root.replaceChildren(debuggerTop, debuggerBody);
    //Init End

    //API Start
    apiValue.innerHTML = config.bjsEngine.isWebGPU
      ? "WebGPU"
      : `WebGL&nbsp;${(config.bjsEngine as Engine).webGLVersion}`;
    //API End

    //Performance Start
    setInterval(() => {
      const fps = config.bjsEngine.getFps();

      frameTimeValue.innerHTML = `∆&nbsp;${(1000 / fps).toFixed(2)}&nbsp;ms`;
      fpsValue.innerHTML = `${Math.round(fps)}&nbsp;fps`;
    }, 1000);
    //Performance End

    //Collapsing/Expanding Start
    performance.style.overflow = "hidden";
    debuggerBody.style.overflow = "hidden";

    debugToggleBtn.addEventListener("click", () => {
      this.toggled = !this.toggled;

      gsap.to([performance, debuggerBody], {
        height: this.toggled ? "auto" : 0,
        width: this.toggled ? "auto" : 0,
        opacity: this.toggled ? 1 : 0,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });

      gsap.to(debugToggleBtn, {
        scale: this.toggled ? 1 : 1.2,
        x: this.toggled ? 0 : -4,
        y: this.toggled ? 0 : 4,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });
    });
    //Collapsing/Expanding End
  }
}
