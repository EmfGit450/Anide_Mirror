/*
  this file is where initialization of the app is done,
  and where the individual components of each ts file is linked
*/

import { Engine } from "@babylonjs/core/Engines/engine";
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";
import { Scene } from "@babylonjs/core/scene";

import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";

import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";

import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color4 } from "@babylonjs/core/Maths/math.color";

import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";


import { Network } from "./network";
import { NetworkRenderer } from "./network-renderer";
import { UI } from "./ui/main";
import { DebuggerUI } from "./ui/debugger";

//Init Start
let engine: WebGPUEngine | Engine | null = null;

async function createEngine(canvas: HTMLCanvasElement) {
  if ("gpu" in navigator) {
    try {
      const webgpuEngine = new WebGPUEngine(canvas);

      await webgpuEngine.initAsync();

      console.log("[Ann] Using WebGPU");
      return webgpuEngine;
    } catch (error) {
      console.warn("[Ann] WebGPU initialization failed; falling back to WebGL", error);
    }
  }

  console.log("[Ann] Using WebGL");
  return new Engine(canvas, true);
}

function createCamera(canvas: HTMLCanvasElement, scene: Scene) {
  const camera = new ArcRotateCamera(
    "camera",
    -Math.PI / 2,
    Math.PI / 2,
    20,
    Vector3.Zero(),
    scene
  );

  camera.lowerRadiusLimit = 4;
  camera.upperRadiusLimit = 260;

  camera.wheelPrecision = 10;
  camera.panningSensibility = 200;

  camera.inertia = 0.9;

  camera.attachControl(canvas, true);

  return camera;
}
//Init End

async function Main() {
  const canvas = document.getElementById("mainCanvas") as HTMLCanvasElement;
  engine = await createEngine(canvas);
  const scene = new Scene(engine);

  scene.clearColor = new Color4(0.01, 0.01, 0.01, 1);

  new HemisphericLight("light", new Vector3(0, 80, 0), scene);

  //@ts-ignore (setting window.cam, debug only)
  window.cam = createCamera(canvas, scene);

  //Tests Start (AI assistance may be used for quick testing)
  const net = new Network();

  const netRenderer = new NetworkRenderer(scene);

  const settingsConfig = {
    rootSelector: ".settings-menu-panel",
    togglerSelector: "#app-settings",

    settingsSelectors: {
      themeToggle: "#theme-toggle"
    }
  };

  const builderConfig = {
    rootSelector: ".builder-panel",
    togglerSelector: "#builder-panel-toggler",

    networkRenderer: netRenderer,

    utilLayer: new UtilityLayerRenderer(scene),

    actionButtonSelectors: {
      addLayerSelector: "#create-layer"
    },

    settings: {
      forwardDirButtonSelectors: {
        px: "#px-dir", nx: "#nx-dir",
        py: "#py-dir", ny: "#ny-dir",
        pz: "#pz-dir", nz: "#nz-dir"
      }
    }
  };



  new DebuggerUI({ rootSelector: ".debugger", bjsEngine: engine });

  const ui = new UI(settingsConfig, builderConfig);
  //Tests End

  let renderingPaused = false;
  engine.runRenderLoop(() => { if (!renderingPaused) scene.render(); });

  //@ts-ignore (setting window.net, debug only)
  window.net = net;

  //Debugger End

  window.addEventListener("resize", () => {
    engine?.resize();
    renderingPaused = getComputedStyle(document.querySelector(".small-screen-error")!).display === "flex";
  });

  window.addEventListener("beforeunload", () => {
    engine?.dispose();
  });

  window.addEventListener("dblclick", () => { document.documentElement.requestFullscreen(); });

  window.addEventListener("contextmenu", (e) => e.preventDefault());
}

Main().catch((err) => console.log("[Ann] Caught runtime error", err));
