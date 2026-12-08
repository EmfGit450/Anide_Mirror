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

  gizmoLatheProfile: Vector3[];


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

function sampleArc(
  cx: number, 
  cy: number, 
  r: number,  
  startAngleDeg: number,
  endAngleDeg: number,
  count: number = 9
): Vector3[] {
  const points: Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const angleDeg = startAngleDeg + (endAngleDeg - startAngleDeg) * t;
    const angleRad = (angleDeg * Math.PI) / 180;
    
    const x = cx + r * Math.cos(angleRad);
    const y = cy + r * Math.sin(angleRad);
    
    points.push(p(x, y));
  }
  return points;
}

// 1. Bottom curve: radius is 0.2 to match the wider shaft.
// Sweeps from (0, 0) to (0.2, 0.2).
const bottomCurve = sampleArc(0, 0.2, 0.2, 270, 0, 15);

// 2. Straight line shaft: extended by 0.4 units (y = 1.2 + 0.4)
const shaftTop = p(0.2, 1.6);

// 3. The Fillet: Shifted up to match the new shaft length.
// Center at (0.3, 1.6) with radius 0.1. Starts at (0.2, 1.6), ends at (0.3, 1.7).
const fillet = sampleArc(0.3, 1.6, 0.1, 180, 90, 15);

// ==========================================
// PART 2: Arrowhead Base & Right Corner
// ==========================================

// 4. Flat base line: Shifted up by 0.4.
const baseEnd = p(0.5, 1.7);

// 5. Right Corner Rounding: Shifted up by 0.4.
// Center at (0.5, 1.75) so the 270° point perfectly hits (0.5, 1.7).
const rightCorner = sampleArc(0.5, 1.75, 0.05, 270, 390, 15);

// ==========================================
// PART 3: Arrowhead Tip (Straight sides + Rounded nose)
// ==========================================

// 6. Straight line at 60 degrees
const lastCornerPt = rightCorner[rightCorner.length - 1];
const angleRad = 60 * Math.PI / 180;
const slope = -Math.tan(angleRad);

// Calculate the exact tangent point for the rounded tip 
const tipCenterY = lastCornerPt.y + slope * (0.1 * Math.cos(30 * Math.PI / 180) - lastCornerPt.x) - 0.1 * Math.sin(30 * Math.PI / 180);
const tangentPoint = p(0.1 * Math.cos(30 * Math.PI / 180), tipCenterY + 0.1 * Math.sin(30 * Math.PI / 180));

// 7. Tip Arc
// Center at (0, tipCenterY), radius 0.1.
const tipArc = sampleArc(0, tipCenterY, 0.1, 30, 90, 15);

// ==========================================
// FINAL SHAPE ASSEMBLY & SCALING
// ==========================================
const unscaledShape = [
  ...bottomCurve,
  shaftTop,
  ...fillet.slice(1),      
  baseEnd,
  ...rightCorner.slice(1), 
  tangentPoint,
  ...tipArc.slice(1)       
];

// Scale all points by 0.05
this.gizmoLatheProfile = unscaledShape.map(pt => p(pt.x * 0.04, pt.y * 0.04));

const gizmoMesh = CreateLathe("gizmo mesh", {
  shape: this.gizmoLatheProfile,
  tessellation: 32,
}, utilLayer.utilityLayerScene);

    gizmoMesh.rotation.z = -90 * Math.PI / 180;

    gizmo.setCustomMesh(gizmoMesh);

    console.log(`Shape length: ${this.gizmoLatheProfile.length}`)
    console.log(`Shape: ${JSON.stringify(this.gizmoLatheProfile, null, 2)}`)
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
