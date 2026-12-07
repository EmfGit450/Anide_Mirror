import { gsap } from "gsap";

import { AxisDragGizmo } from "@babylonjs/core/Gizmos/axisDragGizmo";
import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";
import "@babylonjs/core/Culling/ray";

import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateLathe } from "@babylonjs/core/Meshes/Builders/latheBuilder";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";

import "@babylonjs/core/Rendering/edgesRenderer";

import { Vector3, Quaternion } from "@babylonjs/core/Maths/math.vector";

import { NumberInputUI } from "./number-input";
import { DropdownUI } from "./dropdown";
import { FloatingWindowUI, LayerCreationWindowsUI } from "./floating-window";

import { Network } from "../structure";
import { Layer } from "@babylonjs/core";


//FOR THE GIZMO MESH
import { Curve3 } from "@babylonjs/core/Maths/math.path";

type Cubic = [Vector3, Vector3, Vector3, Vector3];


interface SettingsConfig {
  rootSelector: string;
  togglerSelector: string;

  settingsSelectors: {
    themeToggle: string;
  };
}


interface BuilderConfig {
  rootSelector: string;
  togglerSelector: string;

  network: Network;

  actionButtonSelectors: {
    addLayerSelector: string;
  };

  settings: {
    forwardDirButtonSelectors: {
      px: string, nx: string,
      py: string, ny: string,
      pz: string, nz: string,
    };
  }
}


interface SettingsUI {
  root: HTMLElement;
  toggler: HTMLButtonElement;

  settings: {
    themeToggle: HTMLButtonElement;
  };
}


interface BuilderUI {
  root: HTMLElement;
  toggler: HTMLButtonElement;

  connectedNet: Network;

  actions: {
    addLayer: HTMLButtonElement;
  }

  layerCreationWindowsManager: LayerCreationWindowsUI;

  settings: {
    forwardDirButtons: {
      px: HTMLButtonElement, nx: HTMLButtonElement,
      py: HTMLButtonElement, ny: HTMLButtonElement,
      pz: HTMLButtonElement, nz: HTMLButtonElement,
    };
  }
}


type LayerCreationMenu = FloatingWindowUI;

interface LayerCreationMenuState {
  activation: string;
  shape: {
    forward: number;
    vertical: number;
    horizontal: number;
  };
}


interface UIState {
  settings: {
    panelToggled: boolean; //whether the settings menu is shown or not
    lightMode: boolean;
  }

  builder: {
    panelToggled: boolean;

    settings: {
      forwardDirection: ForwardDirection;
    };
  }
}


export const enum ForwardDirection {
  PositiveX, NegativeX,
  PositiveY, NegativeY,
  PositiveZ, NegativeZ,
}

const DIRECTION_YAW_PITCH = [
  { yaw: 0, pitch: 0 },
  { yaw: Math.PI, pitch: 0 },
  { yaw: 0, pitch: Math.PI / 2 },
  { yaw: 0, pitch: -Math.PI / 2 },
  { yaw: -Math.PI / 2, pitch: 0 },
  { yaw: Math.PI / 2, pitch: 0 },
]

export class UI {
  settingsUI: SettingsUI;
  builderUI: BuilderUI;

  state: UIState;

  forwardDirTweening: boolean = false;

  constructor(settingsConfig: SettingsConfig,
              builderConfig: BuilderConfig) {
    //Init Start
    this.state = {
      settings: {
        panelToggled: false,
        lightMode: false
      },
      builder: {
        panelToggled: false,

        settings: {
          forwardDirection: ForwardDirection.PositiveX
        }
      }
    }


    this.settingsUI = {
      root: document.querySelector(settingsConfig.rootSelector)!,
      toggler: document.querySelector(settingsConfig.togglerSelector)!,

      settings: {
        themeToggle: document.querySelector(settingsConfig.settingsSelectors.themeToggle)!
      }
    }


    this.builderUI = {
      root: document.querySelector(builderConfig.rootSelector)!,
      toggler: document.querySelector(builderConfig.togglerSelector)!,

      connectedNet: builderConfig.network,

      actions: {
        addLayer: document.querySelector(builderConfig.actionButtonSelectors.addLayerSelector)!
      },

      layerCreationWindowsManager: new LayerCreationWindowsUI({
        maxWindows: 5,
        baseZindex: 3,

        spawnStartPos: {
          x: 70,
          y: 50
        }
      }),

      settings: {
        forwardDirButtons: {
          px: document.querySelector(builderConfig.settings.forwardDirButtonSelectors.px)!, nx: document.querySelector(builderConfig.settings.forwardDirButtonSelectors.nx)!,
          py: document.querySelector(builderConfig.settings.forwardDirButtonSelectors.py)!, ny: document.querySelector(builderConfig.settings.forwardDirButtonSelectors.ny)!,
          pz: document.querySelector(builderConfig.settings.forwardDirButtonSelectors.pz)!, nz: document.querySelector(builderConfig.settings.forwardDirButtonSelectors.nz)!
        }
      }
    }


    gsap.set(this.settingsUI.root, { xPercent: 100, opacity: 1 });
    gsap.set(this.builderUI.root, { xPercent: -100, opacity: 1 });

    this.builderUI.connectedNet.networkRoot.rotationQuaternion = Quaternion.Identity();
    //Init End

    //Main UI Togglers Start
    this.settingsUI.toggler.addEventListener("click", () => {
      this.state.settings.panelToggled = !this.state.settings.panelToggled;

      console.log(this.settingsUI.root.offsetWidth)

      gsap.to(this.settingsUI.root, {
        xPercent: this.state.settings.panelToggled ? 0 : 100,
        duration: 0.3,
        ease: "expo.inOut"
      });
      gsap.to(this.settingsUI.toggler.parentElement, {
        x: () => (this.state.settings.panelToggled ? -this.settingsUI.root.offsetWidth : 0),
        duration: 0.3,
        ease: "expo.inOut"
      });
    });

    window.addEventListener("resize", () => {
      gsap.set(this.settingsUI.toggler.parentElement, {
        x: this.state.settings.panelToggled ? -this.settingsUI.root.offsetWidth : 0
      });
    });

    this.builderUI.toggler.addEventListener("click", () => {
      this.state.builder.panelToggled = !this.state.builder.panelToggled;

      gsap.to(this.builderUI.root, {
        xPercent: this.state.builder.panelToggled ? 0 : -100,
        duration: 0.3,
        ease: "circ.inOut"
      });
      gsap.to(this.builderUI.toggler.parentElement, {
        x: () => (this.state.builder.panelToggled ? this.builderUI.root.offsetWidth : 0),
        duration: 0.3,
        ease: "circ.inOut"
      });
    });

    window.addEventListener("resize", () => {
      gsap.set(this.builderUI.toggler.parentElement, {
        x: this.state.builder.panelToggled ? this.builderUI.root.offsetWidth : 0
      });
    });
    //Main UI Togglers End

    //Builder Start

    //Forward Direction Start
    this.builderUI.settings.forwardDirButtons.px.addEventListener("click", () => { this.setForwardDirection(ForwardDirection.PositiveX); });
    this.builderUI.settings.forwardDirButtons.py.addEventListener("click", () => { this.setForwardDirection(ForwardDirection.PositiveY); });
    this.builderUI.settings.forwardDirButtons.pz.addEventListener("click", () => { this.setForwardDirection(ForwardDirection.PositiveZ); });
    this.builderUI.settings.forwardDirButtons.nx.addEventListener("click", () => { this.setForwardDirection(ForwardDirection.NegativeX); });
    this.builderUI.settings.forwardDirButtons.ny.addEventListener("click", () => { this.setForwardDirection(ForwardDirection.NegativeY); });
    this.builderUI.settings.forwardDirButtons.nz.addEventListener("click", () => { this.setForwardDirection(ForwardDirection.NegativeZ); });
    //Forward Direction End

    //Layer Preview Start
    const utilLayer = new UtilityLayerRenderer(this.builderUI.connectedNet.scene);
    const gizmo = new AxisDragGizmo(new Vector3(1, 0, 0), new Color3(0.4, 0.4, 1), utilLayer);

    const p = (radius: number, y: number) => new Vector3(radius, y, 0);

   function bezier(control: Vector3[], steps = 32): Vector3[] {
  const result: Vector3[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const work = control.map(v => v.clone());

    for (let level = work.length - 1; level > 0; level--) {
      for (let j = 0; j < level; j++) {
        work[j] = Vector3.Lerp(work[j]!, work[j + 1]!, t);
      }
    }

    result.push(work[0]!);
  }

  return result;
}

function outwardFlare(
  r0: number,
  y0: number,
  r1: number,
  y1: number,
  steps = 16,
): Vector3[] {
  const points: Vector3[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const s = t * t * t * (10 + t * (-15 + 6 * t)); // quintic smoothstep

    points.push(p(
      r0 + (r1 - r0) * s,
      y0 + (y1 - y0) * t,
    ));
  }

  return points;
}

const bottom = bezier([
  p(0,     -0.12),
  p(0.004, -0.12),
  p(0.008, -0.12),
  p(0.01,  -0.114),
  p(0.01,  -0.107),
  p(0.01,  -0.10),
]);

const shoulderRadius = 0.06;
const shoulderY = 0.045;

const head = [
  // 1. THE GREEN LINE (Axle to Base)
  // This curve smoothly flares out from the shaft and ends perfectly horizontal.
  ...bezier([
    p(0.01, 0.015),       
    p(0.01, 0.03),        // Pulls straight up to keep the shaft vertical
    p(0.03, shoulderY),   // Sweeps outward
    p(shoulderRadius, shoulderY), // Ends flat at the shoulder
  ], 32).slice(1),

  // 2. THE ARROWHEAD (Corners and Sides)
  // Notice the first control point: p(0.04, shoulderY).
  // By pulling it straight horizontally to the left, we force the curve 
  // to wrap around the corner smoothly before going up to the tip.
  ...bezier([
    p(shoulderRadius, shoulderY), // Start exactly where the last curve ended
    p(0.04, shoulderY),           // THE FIX: Pull left to round the bottom corner
    p(0.01, 0.10),                // Pull up to create the straight side
    p(0, 0.12),                   // Rounded tip
  ], 64).slice(1),
];

const shape = [
  ...bottom,
  ...head,
];

const gizmoMesh = CreateLathe("gizmo mesh", {
  shape,
  tessellation: 32,
}, utilLayer.utilityLayerScene);

    gizmo.setCustomMesh(gizmoMesh);

    console.log(`Shape length: ${shape.length}`)
    console.log(`Shape: ${JSON.stringify(shape, null, 2)}`)
    console.log(`Gizmo verts: ${gizmoMesh.getTotalVertices()}`)

    const GRID = 3.5;

    let activeSnapTween: gsap.core.Tween | null = null;

    gizmo.dragBehavior.onDragStartObservable.add(() => {
      activeSnapTween?.kill();
      activeSnapTween = null;
    });

    gizmo.dragBehavior.onDragEndObservable.add(() => {
      const currPos = gizmo.attachedMesh!.position;
      const targetPos = new Vector3(
        Math.round(currPos.x / GRID) * GRID,
        Math.round(currPos.y / GRID) * GRID,
        Math.round(currPos.z / GRID) * GRID
      );

      activeSnapTween = gsap.to(currPos, {
        x: targetPos.x,
        y: targetPos.y,
        z: targetPos.z,
        duration: 0.4,
        ease: "circ.inOut",
        onComplete: () => { activeSnapTween = null; }
      });
    });

    const preview = CreateBox("layerPreview", {
      size: 2.5
    }, this.builderUI.connectedNet.scene);

    const previewMat = new StandardMaterial("layerPreviewMat", this.builderUI.connectedNet.scene);
    previewMat.diffuseColor = new Color3(0x2a / 255, 0x9d / 255, 0xff / 255);
    previewMat.alpha = 0.6;

    preview.material = previewMat;

    preview.enableEdgesRendering();
    preview.edgesWidth = 10;
    preview.edgesColor = new Color4(1, 1, 1, 1);

    gizmo.attachedMesh = preview;

    preview.setParent(this.builderUI.connectedNet.networkRoot);
    //Layer Preview End

    //Layer Creation Windows Start
    this.builderUI.actions.addLayer.addEventListener("click", () => {
      this.builderUI.layerCreationWindowsManager.newWindow();
    });
    //Layer Creation Windows End

    //Builder End
  }

  setForwardDirection(dir: ForwardDirection) {
    if (this.state.builder.settings.forwardDirection === dir) return;
    if (this.forwardDirTweening) return;

    const current = DIRECTION_YAW_PITCH[this.state.builder.settings.forwardDirection];
    const target = DIRECTION_YAW_PITCH[dir];

    const proxy = { yaw: current!.yaw, pitch: current!.pitch };

    const tl = gsap.timeline({
      onStart: () => { this.forwardDirTweening = true; },
      onComplete: () => { this.forwardDirTweening = false; },
      onUpdate: () => {
        this.builderUI.connectedNet.networkRoot.rotationQuaternion = Quaternion.RotationAxis(Vector3.Up(), proxy.yaw).multiply(Quaternion.RotationAxis(Vector3.Forward(), proxy.pitch));
      },
    });

    if (target!.yaw !== current!.yaw) {
      tl.to(proxy, { yaw: target!.yaw, duration: 0.6, ease: "circ.inOut" });
    }
    if (target!.pitch !== current!.pitch) {
      tl.to(proxy, { pitch: target!.pitch, duration: 0.6, ease: "circ.inOut" });
    }

    this.state.builder.settings.forwardDirection = dir;
  }

}
