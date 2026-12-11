import { gsap } from "gsap";


import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateLathe } from "@babylonjs/core/Meshes/Builders/latheBuilder";
import "@babylonjs/core/Rendering/edgesRenderer";

import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

import { AxisDragGizmo } from "@babylonjs/core/Gizmos/axisDragGizmo";
import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";
import "@babylonjs/core/Culling/ray";

import { GlowLayer } from "@babylonjs/core/Layers/glowLayer";

import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";


import { Network } from "../structure";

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


interface FloatingWindowUIConfig {
  rootSelector: string;

  children: HTMLElement[];
  attrs: {
    id: string | undefined,
    classlist: string[] | undefined
  } | undefined;
  stylesObject: object | undefined;

  //unit is px
  collapsedWidth: number | undefined;
  collapsedHeight: number | undefined;
  expandedWidth: number | undefined;
  expandedHeight: number | undefined;

  startPos: { x: number, y: number };
}

export class FloatingWindowUI {
  state: {
    collapsed: boolean;

    zIndex: number;

    pointerId: number | undefined;
    isDragging: boolean;
    cursorMoveSet: boolean;

    clientX: number;
    clientY: number;

    transX: number;
    transY: number;
  };

  children: HTMLElement[];

  data: any;

  constructor(config: FloatingWindowUIConfig) {
    //Init Start
    this.state = {
      collapsed: false,

      zIndex: 3,

      pointerId: undefined,
      isDragging: false,
      cursorMoveSet: false,

      clientX: 0,
      clientY: 0,

      transX: config.startPos.x,
      transY: config.startPos.y
    }

    this.children = config.children;

    const floatingWindow = document.createElement("div");

    floatingWindow.classList.add("floating-window");
    if (config.attrs) {
      if (config.attrs.id) floatingWindow.setAttribute("id", config.attrs.id);
      if (config.attrs.classlist) config.attrs.classlist.forEach(classStr => { floatingWindow.classList.add(classStr); });
    }

    //Modifies styles set by css/ui-components.css
    Object.assign(floatingWindow.style, config.stylesObject);
    floatingWindow.style.position = "fixed";
    floatingWindow.style.transform = `translate(${this.state.transX}px, ${this.state.transY}px)`;


    this.state.zIndex = parseInt(floatingWindow.style.zIndex);


    const topBar = document.createElement("div");
    topBar.classList.add("topBar", "floating-window-no-collapse");
    Object.assign(topBar.style, {
      display: "flex",
      justifyContent: "space-between"
    });
    //Init End

    //Dragging Start
    const dragger = document.createElement("button");
    dragger.innerHTML = `
      <svg viewBox="0 0 24 24" stroke="#000" stroke-width="1.5" stroke-linecap="round">
        <path d="M 2 12 L 22 12 M 12 2 L 12 22 M 2 12 L 5 15 M 2 12 L 5 9 M 22 12 L 19 15 M 22 12 L 19 9 M 12 2 L 15 5 M 12 2 L 9 5 M 12 22 L 9 19 M 12 22 L 15 19"/>
      </svg>
    `;
    dragger.style.cursor = "move";

    document.addEventListener("pointerdown", (e) => {
      if (!dragger.contains(e.target as Node)) return;

      this.state.pointerId = e.pointerId;
      this.state.isDragging = true;

      this.state.clientX = e.clientX;
      this.state.clientY = e.clientY;
    }, { capture: true });

    document.addEventListener("pointermove", (e) => {
      if (e.pointerId != this.state.pointerId || !this.state.isDragging) return;

      if (!this.state.cursorMoveSet) {
        document.body.style.cursor = "move";
        this.state.cursorMoveSet = true;
      }


      const newCX = e.clientX;
      const newCY = e.clientY;

      this.state.transX += newCX - this.state.clientX;
      this.state.transY += newCY - this.state.clientY;

      floatingWindow.style.transform = `translate(${this.state.transX}px, ${this.state.transY}px)`;

      this.state.clientX = newCX;
      this.state.clientY = newCY;
    });

    const onup = () => {
      this.state.isDragging = false;
      this.state.pointerId = undefined;
      this.state.cursorMoveSet = false;
      document.body.style.cursor = "auto";
    }

    document.addEventListener("pointerup", onup);
    document.addEventListener("pointercancel", onup);

    topBar.append(dragger);
    //Dragging End

    //Expand/Collapse Start
    const toggler = document.createElement("button");
    toggler.innerHTML = `
      <svg viewBox="0 0 32 32">
        <g transform-origin="center" transform="scale(0.7)">
          <path d="M18.09268 12.75058c.10934.68189.7718 1.20826 1.45618 1.20992 0 0 6.23915 0 6.23915 0 1.96865-.03352 1.97283-2.96501-.00007-2.99901.00007 0-2.61919 0-2.61919 0l7.89193-7.89241c.58574-.58574.58574-1.53514 0-2.12039-.58574-.58574-1.53465-.58574-2.12039 0l-7.89193 7.89193V6.22136c-.03198-1.96805-2.96586-1.97294-2.99901.00007 0-.00007 0 6.23957 0 6.23957C18.06271 12.55742 18.07039 12.65393 18.09268 12.75058z" />
          <path d="M12.46136 4.72186c-.82785 0-1.49951.67116-1.49951 1.49951v2.61925L3.06993.94869C1.66016-.41771-.42469 1.6472.94959 3.06913.94954 3.06908 8.84146 10.9615 8.84146 10.9615H6.22221c-1.96795.03183-1.97294 2.96597.00007 2.99901-.00007 0 6.23909 0 6.23909 0 .32008-.0024.63198-.11599.88947-.30374.38254-.28355.58459-.72834.61001-1.19577.00003.00001.00003-6.23963.00003-6.23963C13.96087 5.39302 13.28921 4.72186 12.46136 4.72186z" />
          <path d="M13.91761 19.25838c-.11004-.69488-.77012-1.18987-1.45625-1.21033.00001-.00002-6.23914-.00002-6.23914-.00002-1.96886.03368-1.97269 2.96497.00007 2.99901-.00007 0 2.61919 0 2.61919 0l-7.89193 7.89242c-.58574.58574-.58574 1.53514 0 2.12039.58574.58574 1.53465.58574 2.12039 0l7.89193-7.89193v2.61925c.03191 1.96815 2.96594 1.97282 2.99901-.00007 0 .00007 0-6.23957 0-6.23957C13.94758 19.45124 13.93976 19.35494 13.91761 19.25838z" />
          <path d="M23.16877 21.04704h2.61925c1.96806-.03177 1.97281-2.96605-.00007-2.99901.00007 0-6.23909 0-6.23909 0-.39021.02996-.78011.15456-1.05177.45031-.29372.27176-.41828.65998-.44772 1.0492-.00002-.00001-.00002 6.23963-.00002 6.23963.03377 1.96893 2.96488 1.97271 2.99901-.00006 0 .00006 0-2.61919 0-2.61919l7.89193 7.89193c.58574.58574 1.53465.58574 2.12039 0 .58574-.58526.58574-1.53465 0-2.12039L23.16877 21.04704z" />
        </g>
      </svg>
    `;
    toggler.style.cursor = "pointer";

    // const collapsibleElements = config.children.filter(element => !element.classList.contains("floating-window-no-collapse"));
    const collapsibleElements: HTMLElement[] = [];
    const incollapsibleElements: HTMLElement[] = [];

    for (const element of config.children) {
      if (element.classList.contains("floating-window-no-collapse")) {
        incollapsibleElements.push(element);
      }
      else collapsibleElements.push(element);
    }

    const collapsiblesWrapper = document.createElement("div");
    collapsiblesWrapper.append(...collapsibleElements);
    const incollapsiblesWrapper = document.createElement("div");
    incollapsiblesWrapper.append(...incollapsibleElements);

    const cWidth = config.collapsedWidth ?? 96;
    const cHeight = config.collapsedHeight ?? 54;

    const eWidth = config.expandedWidth ?? 208;
    const eHeight = config.expandedHeight ?? 272;

    toggler.addEventListener("click", () => {
      this.state.collapsed = !this.state.collapsed;

      gsap.to(floatingWindow, {
        width: this.state.collapsed ? cWidth : eWidth,
        height: this.state.collapsed ? cHeight : eHeight,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });

      gsap.to(collapsibleElements, {
        scale: this.state.collapsed ? 0 : 1,
        opacity: this.state.collapsed ? 0 : 1,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });
    });

    topBar.append(toggler);
    //Expand/Collapse End

    floatingWindow.append(topBar);
    floatingWindow.append(collapsiblesWrapper, incollapsiblesWrapper);

    document.querySelector(config.rootSelector)!.append(floatingWindow);
  }
}


interface LayerCreationWindowsUIConfig {
  maxWindows: number;
  baseZindex: number;

  spawnStartPos: { x: number, y: number };

  network: Network;
}

export class LayerCreationWindowsUI {
  windows: FloatingWindowUI[];

  windowCount: number;

  maxWindows: number;
  baseZindex: number;

  spawnStartPos: { x: number, y: number };


  connectedNet: Network;


  utilLayer: UtilityLayerRenderer;
  glowLayer: GlowLayer;

  gizmoLatheShape: Vector3[];

  constructor(config: LayerCreationWindowsUIConfig) {
    this.windows = [];

    this.windowCount = 0;

    this.maxWindows = config.maxWindows;
    this.baseZindex = config.baseZindex;

    this.spawnStartPos = config.spawnStartPos;


    this.connectedNet = config.network;


    this.utilLayer = new UtilityLayerRenderer(config.network.scene);
    this.glowLayer = new GlowLayer("preview glow", config.network.scene);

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

    //UI Start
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
      left: "1rem",
      bottom: "1rem",
      flexShrink: "0",
      width: "1.3rem",
      height: "1.3rem",
      borderRadius: "1rem",

      background: `hsl(${randHue}, 100%, ${randLightness * 100}%)`,
      boxShadow: "0 0 1rem #111"
    });

    const floatingWindow = new FloatingWindowUI({
      rootSelector: "body",

      children: [activationConfig, shapeConfig, activityIndicator],
      attrs: {
        classlist: ["layer-creation-window"],
        id: undefined
      },

      stylesObject: {
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",

        height: "19rem",

        zIndex: this.baseZindex + this.windows.length
      },

      collapsedWidth: undefined, collapsedHeight: 96,
      expandedWidth: undefined, expandedHeight: 304,

      startPos: {
        x: this.spawnStartPos.x,
        y: this.spawnStartPos.y,
      }
    });
    //UI End

    //Data Init
    floatingWindow.data = {
      activation: "Linear",
      shape: { f: 1, v: 1, h: 1 }
    };

    //Activation Start
    const activationDropdown = new ActivationDropdownUI({
      rootSelector: undefined,
      rootElement: activationConfig,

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
        boxShadow: `0 0 1rem hsl(${randHue}, 100%, ${randLightness * 100}%)`,
        ease: "circ.inOut",
        duration: 0.3
      });
      gsap.to((preview.material as StandardMaterial).emissiveColor, {
        r: 0.2, g: 0.2, b: 0.2,
        ease: "circ.inOut",
        duration: "0.3"
      });
    };

    const indicateInactivity = () => {
      gsap.to(activityIndicator.style, {
        boxShadow: "0 0 1rem #111",
        ease: "circ.inOut",
        duration: 0.3
      });
      gsap.to((preview.material as StandardMaterial).emissiveColor, {
        r: 0, g: 0, b: 0,
        ease: "circ.inOut",
        duration: "0.3"
      });
    }

    //Shape Start
    const numberInputConfig = {
      rootSelector: undefined,
      rootElement: shapeNumberInputs,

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
    const gizmo = new AxisDragGizmo(new Vector3(1, 0, 0), undefined, this.utilLayer);

    const gizmoMesh = CreateLathe("gizmo mesh", {
      shape: this.gizmoLatheShape,
      tessellation: 24,
    }, this.utilLayer.utilityLayerScene);

    gizmoMesh.rotation.z = -90 * Math.PI / 180;

    gizmo.setCustomMesh(gizmoMesh);


    const preview = CreateBox("layerPreview", {
      size: 2.5
    }, this.connectedNet.scene);

    const previewMat = new StandardMaterial("layerPreviewMat", this.connectedNet.scene);
    previewMat.diffuseColor = color3FromHSL(randHue, 1, randLightness);
    previewMat.specularColor = Color3.Black();
    previewMat.emissiveColor = Color3.Black();
    previewMat.alpha = 0.6;

    preview.material = previewMat;

    preview.enableEdgesRendering();
    preview.edgesWidth = 10;
    preview.edgesColor = new Color4(1, 1, 1, 1);

    gizmo.attachedMesh = preview;

    preview.setParent(this.connectedNet.networkRoot);


    const GRID = 3.5;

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

    this.windowCount++;
    this.windows.push(floatingWindow);
  }
}
