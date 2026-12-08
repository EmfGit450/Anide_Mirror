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

    // ==========================================
    // PART 1: Bottom Shaft & Shoulder Transition
    // ==========================================

    // Bottom curve
    const bottomCurve = sampleArc(0, 0.1, 0.1, 270, 0, 9);

    // Straight line shaft
    const shaftTop = p(0.1, 0.8);

    // Top curve (shoulder)
    const topCurve = sampleArc(0.2, 0.8, 0.1, 180, 90, 9);

    // Initialize shape array (ends exactly at 0.2, 0.9)
    const shape = [
      ...bottomCurve,
      shaftTop,
      ...topCurve.slice(1)
    ];

    // ==========================================
    // PART 2: Arrowhead Geometry
    // ==========================================

    // 1. Line 0.1 units in the x direction
    const baseEnd = p(0.3, 0.9);
    shape.push(baseEnd);

    // 2. Circle at [0.2, 0.9], radius 0.1, 270° to 330°
    const cornerSamples = sampleArc(0.2, 0.9, 0.1, 270, 330, 9);
    shape.push(...cornerSamples);

    // 3. Line to x = 0 at a 60-degree angle with the base line
    const lastCornerPt = cornerSamples[cornerSamples.length - 1]!;
    // The base line is horizontal (0°). The line goes left and up, so the
    // interior angle is 60°. We use tan(60°) to calculate the height increase (dy).
    const dy = lastCornerPt.x * Math.tan(60 * Math.PI / 180);
    const tipY = lastCornerPt.y + dy;
    const tipPoint = p(0, tipY);
    shape.push(tipPoint);

    // 4. Circle at [0, tipY - 0.1], radius 0.1, 90° to 30°
    const tipSamples = sampleArc(0, tipY - 0.1, 0.1, 90, 30, 9);
    // slice(1) because the 90° sample is mathematically identical to tipPoint
    shape.push(...tipSamples.slice(1));

const gizmoMesh = CreateLathe("gizmo mesh", {
  shape,
  tessellation: 32,
}, utilLayer.utilityLayerScene);

    gizmoMesh.scaling = new Vector3(0.5, 0.5, 0.5);
    gizmoMesh.translate(new Vector3(0, 1, 0), -0.7);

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
