import { gsap } from "gsap";


import { Engine } from "@babylonjs/core/Engines/engine";
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";
import { Scene } from "@babylonjs/core/scene";

import { Camera } from "./camera";

import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";

import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";


import { Network, ActivationType, ConnectionType, LayerData } from "./structure";
import { UI } from "./ui/main";
import { DebuggerUI } from "./ui/debugger";

import { FloatingWindowUI } from "./ui/floating-window";


//Init Start
let engine: WebGPUEngine | Engine | null = null;

async function createEngine(canvas: HTMLCanvasElement) {
  if ("gpu" in navigator) {
    try {
      const webgpuEngine = new WebGPUEngine(canvas);

      await webgpuEngine.initAsync();

      console.log("Ann - Using WebGPU");
      return webgpuEngine;
    } catch (error) {
      console.warn("Ann - WebGPU initialization failed; falling back to WebGL", error);
    }
  }

  console.log("Ann - Using WebGL");
  return new Engine(canvas, true);
}
//Init End

async function Main() {
  const canvas = document.getElementById("mainCanvas") as HTMLCanvasElement;
  engine = await createEngine(canvas);
  const scene = new Scene(engine);

  scene.clearColor = new Color4(0.01, 0.01, 0.01, 1);

  new HemisphericLight("light", new Vector3(0, 80, 0), scene);

  new Camera({ scene: scene, canvas: canvas });

  //Tests Start (AI assistance used for quick testing)
  const net = new Network(scene);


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

    network: net,

    actionButtonSelectors: {
      addLayerSelector: "#create-layer"
    },

    createLayerMenuConfig: {
      activation: {
        rootSelector: "#tb"//".activation-config"
      },
      shape: {
        rootSelector: "#ta"//".shape-number-inputs"
      }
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

  engine.runRenderLoop(() => { scene.render(); });

  //@ts-ignore
  window.net = () => net;
  //@ts-ignore
  window.ws = () => ui.builderUI.layerCreationWindowsManager;

  const totalVertices = scene.meshes.reduce(
    (total, mesh) => total + mesh.getTotalVertices(),
    0
  );

  console.log(totalVertices);

  //Debugger End

  window.addEventListener("resize", () => {
    engine?.resize();

    const sseDisplay = getComputedStyle(document.querySelector(".small-screen-error")!).display;

    if (sseDisplay == "none") {
      engine?.runRenderLoop(() => {});
    }
    else if (sseDisplay == "flex") {
      engine?.runRenderLoop(() => { scene.render(); });
    }
  });

  window.addEventListener("dblclick", () => { document.documentElement.requestFullscreen(); });

  window.addEventListener("contextmenu", (e) => e.preventDefault());
}

Main().catch((err) => console.log("Ann - Caught runtime error", err));
