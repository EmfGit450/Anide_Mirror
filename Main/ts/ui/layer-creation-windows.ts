import { gsap } from "gsap";


import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateLathe } from "@babylonjs/core/Meshes/Builders/latheBuilder";
import "@babylonjs/core/Rendering/edgesRenderer";

import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

import { AxisDragGizmo } from "@babylonjs/core/Gizmos/axisDragGizmo";
import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";
import "@babylonjs/core/Culling/ray";

import { GlowLayer } from "@babylonjs/core/Layers/glowLayer";

import { type ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";

import { Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";

import { Network } from "../structure";

import { FloatingWindowUI } from "./floating-window";
import { NumberInputUI } from "./number-input";
import { ActivationDropdownUI } from "./dropdown";


function color3FromHSL(h: number, s: number, l: number) {
  // h: degrees (0–360); s and l: 0–1
  h = ((h % 360) + 360) % 360 / 360;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h * 6) % 2 - 1));
  const m = l - c / 2;

  let r, g, b;
  if (h < 1 / 6)      [r, g, b] = [c, x, 0];
  else if (h < 2 / 6) [r, g, b] = [x, c, 0];
  else if (h < 3 / 6) [r, g, b] = [0, c, x];
  else if (h < 4 / 6) [r, g, b] = [0, x, c];
  else if (h < 5 / 6) [r, g, b] = [x, 0, c];
  else                [r, g, b] = [c, 0, x];

  return new Color3(r + m, g + m, b + m);
}


interface LayerCreationWindowsUIConfig {
  wrapperRoot: HTMLElement | string;

  maxWindows: number;
  baseZindex: number;

  spawnStartPos: { x: number, y: number };

  network: Network;
}

export class LayerCreationWindowsUI {
  windowsWrapper: HTMLDivElement;
  windows: Map<number, FloatingWindowUI>;

  windowCount: number;

  maxWindows: number;
  baseZindex: number;

  spawnStartPos: { x: number, y: number };


  connectedNet: Network;


  utilLayer: UtilityLayerRenderer;
  glowLayer: GlowLayer;
  gizmosLayer: TransformNode;

  gizmoLatheShape: Vector3[];

  constructor(config: LayerCreationWindowsUIConfig) {
    this.windowsWrapper = document.createElement("div");
    this.windowsWrapper.classList.add("layer-creation-windows-wrapper");
    Object.assign(this.windowsWrapper.style, {
      position: "absolute",
      top: "0",
      left: "0",
      width: "100%",
      height: "100%",

      pointerEvents: "none"
    });

    if (typeof config.wrapperRoot == "string") {
      const root = document.querySelector(config.wrapperRoot);
      if (!root) {
        throw new Error(`LayerCreationWindowsUI: no element matches ${config.wrapperRoot}`);
      }
      root.append(this.windowsWrapper);
    }
    else {
      config.wrapperRoot.append(this.windowsWrapper);
    }

    this.windows = new Map();

    this.windowCount = 0;

    this.maxWindows = config.maxWindows;
    this.baseZindex = config.baseZindex;

    this.spawnStartPos = config.spawnStartPos;


    this.connectedNet = config.network;


    this.utilLayer = new UtilityLayerRenderer(config.network.scene);
    this.glowLayer = new GlowLayer("preview glow", config.network.scene);
    this.gizmosLayer = new TransformNode("gizmos layer", this.utilLayer.utilityLayerScene);

    this.gizmoLatheShape = [
      new Vector3(-1.4695761589768239e-18, 0, 0),
      new Vector3(-0.0026422324956413383, 0.00044893335753306006, 0),
      new Vector3(-0.004987918414869863, 0.001745348140255758, 0),
      new Vector3(-0.006773793593826274, 0.0037437433878773087, 0),
      new Vector3(-0.007799423297454589, 0.006219832528349486, 0),
      new Vector3(-0.007949697679145941, 0.008895715808826468, 0),
      new Vector3(-0.007207750943219353, 0.011471069912940467, 0),
      new Vector3(-0.00565685424949238, 0.013656854249492381, 0),
      new Vector3(-0.003471069912940468, 0.015207750943219352, 0),
      new Vector3(-0.0008957158088264607, 0.015949697679145943, 0),
      new Vector3(0.0017801674716505156, 0.01579942329745459, 0),
      new Vector3(0.004256256612122692, 0.014773793593826275, 0),
      new Vector3(0.0062546518597442384, 0.01298791841486987, 0),
      new Vector3(0.007551066642466942, 0.010642232495641337, 0),
      new Vector3(0.008, 0.008, 0),
      new Vector3(0.008, 0.064, 0),
      new Vector3(0.008025151160427029, 0.06444785790441324, 0),
      new Vector3(0.008100288351272704, 0.06489008373582526, 0),
      new Vector3(0.008224466678766529, 0.06532111624782068, 0),
      new Vector3(0.008396124528390322, 0.06573553495647023, 0),
      new Vector3(0.008613103203086862, 0.06612812830606135, 0),
      new Vector3(0.008872674070127881, 0.06649395920743494, 0),
      new Vector3(0.00917157287525381, 0.0668284271247462, 0),
      new Vector3(0.009506040792565064, 0.06712732592987213, 0),
      new Vector3(0.009871871693938654, 0.06738689679691313, 0),
      new Vector3(0.010264465043529767, 0.06760387547160968, 0),
      new Vector3(0.010678883752179331, 0.06777553332123348, 0),
      new Vector3(0.011109916264174742, 0.06789971164872731, 0),
      new Vector3(0.011552142095586769, 0.06797484883957297, 0),
      new Vector3(0.012, 0.068, 0),
      new Vector3(0.02, 0.068, 0),
      new Vector3(0.020298084532352347, 0.06802233834754975, 0),
      new Vector3(0.020589510348821807, 0.06808885438842772, 0),
      new Vector3(0.020867767478235117, 0.06819806226419516, 0),
      new Vector3(0.021126640116127242, 0.068347522451368, 0),
      new Vector3(0.021360345475541838, 0.06853389625634035, 0),
      new Vector3(0.02156366296493606, 0.06875302039628253, 0),
      new Vector3(0.021732050807568876, 0.069, 0),
      new Vector3(0.021861747497288406, 0.06926931795126721, 0),
      new Vector3(0.021949855824363648, 0.06955495813208737, 0),
      new Vector3(0.021994407594362362, 0.06985053981282716, 0),
      new Vector3(0.021994407594362362, 0.07014946018717284, 0),
      new Vector3(0.021949855824363648, 0.07044504186791263, 0),
      new Vector3(0.021861747497288413, 0.0707306820487328, 0),
      new Vector3(0.021732050807568876, 0.071, 0),
      new Vector3(0.003464101615137755, 0.10264101615137752, 0),
      new Vector3(0.00330495509726398, 0.10289429638363203, 0),
      new Vector3(0.0031273259298721197, 0.10313497535881247, 0),
      new Vector3(0.0029322074873193056, 0.1033617071024612, 0),
      new Vector3(0.002720690951083678, 0.10357322363869685, 0),
      new Vector3(0.0024939592074349347, 0.10376834208124965, 0),
      new Vector3(0.002253280232254489, 0.10394597124864152, 0),
      new Vector3(0.002000000000000001, 0.10410511776651529, 0),
      new Vector3(0.0017355349564702335, 0.10424489162298722, 0),
      new Vector3(0.00146136409746558, 0.10436451114595435, 0),
      new Vector3(0.0011790206976436165, 0.1044633073745221, 0),
      new Vector3(0.0008900837358252578, 0.10454072780010483, 0),
      new Vector3(0.0005961690647046985, 0.10459633945627804, 0),
      new Vector3(0.0002989203743456967, 0.10462983134010224, 0),
      new Vector3(2.449293598294707e-19, 0.10464101615137754, 0),
    ];
  }

  newWindow() {
    if (this.windowCount == this.maxWindows) {
      console.error("Maximum window count reached for LayerCreationWindowsUI");
      return;
    }

    //Init Start
    const activationConfig = document.createElement("div");
    activationConfig.classList.add("activation-config");
    activationConfig.style.userSelect = "none";

    const activationLabel = document.createElement("label");
    activationLabel.textContent = "Activation";
    activationLabel.style.fontSize = "var(--fs-m)";

    activationConfig.append(activationLabel);

    const shapeConfig = document.createElement("div");
    shapeConfig.classList.add("shape-config");
    shapeConfig.style.userSelect = "none";

    const shapeLabel = document.createElement("label");
    shapeLabel.textContent = "Shape";
    shapeLabel.style.fontSize = "var(--fs-m)";

    const shapeNumberInputs = document.createElement("div");
    shapeNumberInputs.classList.add("shape-number-inputs");
    Object.assign(shapeNumberInputs.style, {
      display: "flex",
      gap: "0.5rem",
      marginTop: "-0.4rem"
    });

    shapeConfig.append(shapeLabel, shapeNumberInputs);


    let randHue = Math.random() * 360;
    let randLightness = Math.random() * (0.8 - 0.5) + 0.5;


    const activityIndicator = document.createElement("div");
    activityIndicator.classList.add("activity-indicator", "floating-window-no-collapse");
    Object.assign(activityIndicator.style, {
      position: "absolute",
      left: "0.9rem",
      bottom: "0.9rem",

      flexShrink: "0",
      width: "1.5rem",
      height: "1.5rem",
      borderRadius: "1rem",

      zIndex: "0",

      background: `hsl(${randHue}, 100%, ${randLightness * 100}%)`,
      boxShadow: "0 0 1rem #111"
    });

    const floatingWindow = new FloatingWindowUI({
      root: this.windowsWrapper,

      children: [activationConfig, shapeConfig, activityIndicator],
      attrs: {
        classlist: ["layer-creation-window"],
        id: undefined
      },

      styles: {
        root: {
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",

          height: "19rem",

          zIndex: this.baseZindex + this.windowCount,

          pointerEvents: "auto"
        },
        collapsiblesWrapper: {
          position: "relative",
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",

          zIndex: "1"
        },
        incollapsiblesWrapper: undefined
      },

      collapsedWidth: undefined, collapsedHeight: 96,
      expandedWidth: undefined, expandedHeight: 304,

      startPos: {
        x: this.spawnStartPos.x,
        y: this.spawnStartPos.y,
      },


      onDestroyCallback: () => {}
    });
    //Init End

    //Data Init
    floatingWindow.data = {
      activation: "Linear",
      shape: { f: 1, v: 1, h: 1 }
    };

    //Activation Start
    const activationDropdown = new ActivationDropdownUI({
      root: activationConfig,

      stylesObject: {
        transform: "translateY(0.3rem)"
      },

      options: [
        "Linear", "Sigmoid", "Tanh", "Mish", "Swish",
        "Softplus", "ReLU", "LeakyReLU", "GELU", "ELU", "Softmax"
      ],
      initialValueIndex: 0
    });

    activationDropdown.setCallback(() => {
      floatingWindow.data.activation = activationDropdown.getValue();
    });
    //Activation End

    const indicateActivity = () => {
      gsap.to(activityIndicator, {
        boxShadow: `0 0 1rem hsl(${randHue}, 100%, 70%)`,
        ease: "circ.inOut",
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to((preview.material as StandardMaterial).emissiveColor, {
        r: 0.2, g: 0.2, b: 0.2,
        ease: "circ.inOut",
        duration: 0.3,
        overwrite: "auto"
      });
    };

    const indicateInactivity = () => {
      gsap.to(activityIndicator, {
        boxShadow: "0 0 1rem #111",
        ease: "circ.inOut",
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to((preview.material as StandardMaterial).emissiveColor, {
        r: 0, g: 0, b: 0,
        ease: "circ.inOut",
        duration: 0.3,
        overwrite: "auto"
      });
    }

    //Shape Start
    const numberInputConfig = {
      root: shapeNumberInputs,

      stylesObject: { color: "#fff" },

      initial: 1, min: 1, max: 1000
    };

    const forward = new NumberInputUI(numberInputConfig);
    const vertical = new NumberInputUI(numberInputConfig);
    const horizontal = new NumberInputUI(numberInputConfig);

    forward.callbacks.holdStart = indicateActivity;
    vertical.callbacks.holdStart = indicateActivity;
    horizontal.callbacks.holdStart = indicateActivity;

    forward.callbacks.holdEnd = indicateInactivity;
    vertical.callbacks.holdEnd = indicateInactivity;
    horizontal.callbacks.holdEnd = indicateInactivity;

    forward.callbacks.beforeChange = ((next: number) => {
      const v = vertical.getValue();
      const h = horizontal.getValue();

      if (next * v * h > 1000) return false;
      else {
        floatingWindow.data.shape.f = next;

        gsap.to(preview.scaling, {
          x: next,
          ease: "circ.inOut",
          duration: 0.1,
          overwrite: "auto"
        });

        return true;
      }
    });
    vertical.callbacks.beforeChange = ((next: number) => {
      const f = forward.getValue();
      const h = horizontal.getValue();

      if (f * next * h > 1000) return false;
      else {
        floatingWindow.data.shape.v= next;

        gsap.to(preview.scaling, {
          y: next,
          ease: "circ.inOut",
          duration: 0.1,
          overwrite: "auto"
        });

        return true;
      }
    });
    horizontal.callbacks.beforeChange = ((next: number) => {
      const f = forward.getValue();
      const v = vertical.getValue();

      if (f * v * next > 1000) return false;
      else {
        floatingWindow.data.shape.h = next;

        gsap.to(preview.scaling, {
          z: next,
          ease: "circ.inOut",
          duration: 0.1,
          overwrite: "auto"
        });

        return true;
      }
    });
    //Shape End

    //Position Start
    const GRID = 3.5;


    const gizmo = new AxisDragGizmo(new Vector3(1, 0, 0), undefined, this.utilLayer);
    gizmo.updateGizmoRotationToMatchAttachedMesh = true;

    const gizmoMesh = CreateLathe("gizmo mesh", {
      shape: this.gizmoLatheShape,
      tessellation: 24,
    }, this.utilLayer.utilityLayerScene);

    gizmoMesh.rotationQuaternion = Quaternion.RotationAxis(
      Vector3.Forward(),
      -Math.PI / 2
    );
    gizmoMesh.bakeCurrentTransformIntoVertices();

    gizmo.setCustomMesh(gizmoMesh);


    const allPreviews = this.connectedNet.networkRoot.getChildMeshes().filter(mesh => mesh.name == "layerPreview");
    let maxX = -Infinity;
    let minX = Infinity;
    let mxhForward = 1;
    let mnhForward = 1;

    for (let i = 0; i < allPreviews.length; i++) {
      const x = allPreviews[i]!.position.x; //x axis relative to the network's transform node
      const scalex = allPreviews[i]!.scaling.x; //extent of the preview furthest from [0,0,0]
      if (x > maxX) {
        maxX = x;
        mxhForward = 1.25 * scalex; //need half-forward
      }
      if (x < minX) {
        minX = x;
        mnhForward = 1.25 * scalex;
      }
    }

    if (maxX == -Infinity) maxX = -7;


    const preview = CreateBox("layerPreview", { size: 2.5 }, this.connectedNet.scene);

    const previewMat = new StandardMaterial("layerPreviewMat", this.connectedNet.scene);
    previewMat.diffuseColor = color3FromHSL(randHue, 1, randLightness);
    previewMat.specularColor = Color3.Black();
    previewMat.emissiveColor = Color3.Black();
    previewMat.alpha = 0.8;

    preview.material = previewMat;

    preview.enableEdgesRendering();
    preview.edgesWidth = 10;
    preview.edgesColor = new Color4(1, 1, 1, 1);

    preview.parent = this.connectedNet.networkRoot;

    let targetX = (this.connectedNet.scene.activeCamera as ArcRotateCamera).target.x;
    console.log(
      "tX: ", targetX,
      "\nmaxX: ", maxX,
      "\nminX: ", minX,
      "\nmxhForward: ", mxhForward,
      "\nmnhForward: ", mnhForward
    )
    if (targetX < maxX + mxhForward && targetX > maxX - mxhForward) {
      console.log("Inside max")
      targetX = maxX + mxhForward + 3.5;
    }
    else if (targetX < minX + mnhForward && targetX > minX - mnhForward) {
      console.log("Inside min")
      targetX = minX - mnhForward - 3.5;
    }

    //need to spawn not at targetX but at the intersection of 

    preview.position.x = Math.round(targetX / GRID) * GRID;

    gizmo.attachedMesh = preview;


    let activeSnapTween: gsap.core.Tween | null = null;

    gizmo.dragBehavior.onDragStartObservable.add(() => {
      activeSnapTween?.kill();
      activeSnapTween = null;

      indicateActivity();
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
        duration: 0.1,
        ease: "circ.inOut",
        onComplete: () => { activeSnapTween = null; }
      });

      indicateInactivity();
    });
    //Position End

    //Destruction Start
    floatingWindow.setOnDestroyCallback(() => {
      gsap.to([gizmoMesh.scaling, preview.scaling], {
        x: 0, y: 0, z: 0,
        ease: "circ.inOut",
        duration: 0.3,
        onComplete: () => {
          gizmo.dispose();
          gizmoMesh.dispose();
          preview.dispose();

          this.windowCount--;
          this.windows.delete(this.baseZindex + this.windowCount);
        }
      });
    });
    //Destruction End

    this.windowCount++;
    this.windows.set(this.baseZindex + this.windowCount, floatingWindow);
  }
}
