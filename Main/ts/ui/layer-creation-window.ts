/*
  Layer creation window is defined here
  for ts/ui/main.ts
*/

import { gsap } from "gsap";


import { DropdownUI } from "./dropdown";
import { NumberInputUI } from "./number-input";

import { LayerPreview } from "./layer-preview";


type LayerCreationWindowEvents = {
  beforeActivationChange: (activation: string) => void;
  beforeShapeChange: (nextF: number, nextV: number, nextH: number) => void;
}


export class LayerCreationWindowUI {
  private state: {
    collapsed: boolean;

    pointerId: number | undefined;
    isDragging: boolean;
    cursorMoveSet: boolean;

    clientX: number;
    clientY: number;

    transX: number;
    transY: number;
  };

  private listeners: { [E in keyof LayerCreationWindowEvents]: LayerCreationWindowEvents[E][] } = {
    beforeActivationChange: [],
    beforeShapeChange: []
  }


  private floatingWindow: HTMLDivElement


  constructor(config: {
    startPos: { x: number, y: number };

    layerPreview: LayerPreview;
  }) {
    //Init Start
    this.state = {
      collapsed: false,

      pointerId: undefined,
      isDragging: false,
      cursorMoveSet: false,

      clientX: 0,
      clientY: 0,

      transX: config.startPos.x,
      transY: config.startPos.y
    }

    this.floatingWindow = document.createElement("div");
    this.floatingWindow.classList.add("floating-window", "layer-creation-window");

    Object.assign(this.floatingWindow.style, {
      display: "flex",
      flexDirection: "column",
      gap: "1.5rem",

      height: "19.3rem",

      zIndex: 3,

      pointerEvents: "auto"
    });

    this.floatingWindow.style.position = "fixed";
    //to avoid conflicts between inline styles and gsap
    gsap.set(this.floatingWindow, { x: this.state.transX, y: this.state.transY });
    //Init End

    //Topbar
    const topBar = document.createElement("div");
    topBar.classList.add("topBar", "floating-window-no-collapse");
    Object.assign(topBar.style, {
      display: "flex"
    });

    //Dragging Start
    const dragger = document.createElement("button");
    dragger.classList.add("floating-window-dragger");
    dragger.innerHTML = `
      <svg viewBox="0 0 24 24" stroke="#000" stroke-width="1.5" stroke-linecap="round">
        <path d="M 2 12 L 22 12 M 12 2 L 12 22 M 2 12 L 5 15 M 2 12 L 5 9 M 22 12 L 19 15 M 22 12 L 19 9 M 12 2 L 15 5 M 12 2 L 9 5 M 12 22 L 9 19 M 12 22 L 15 19"/>
      </svg>
    `;
    dragger.style.cursor = "move";

    const ondown = (e: PointerEvent) => {
      if (!dragger.contains(e.target as Node)) return;

      this.state.pointerId = e.pointerId;
      this.state.isDragging = true;

      this.state.clientX = e.clientX;
      this.state.clientY = e.clientY;
    };

    document.addEventListener("pointerdown", ondown, { capture: true });

    const onmove = (e: PointerEvent) => {
      if (e.pointerId != this.state.pointerId || !this.state.isDragging) return;

      if (!this.state.cursorMoveSet) {
        document.body.style.cursor = "move";
        this.state.cursorMoveSet = true;
      }

      const newCX = e.clientX;
      const newCY = e.clientY;

      this.state.transX += newCX - this.state.clientX;
      this.state.transY += newCY - this.state.clientY;

      gsap.set(this.floatingWindow, { x: this.state.transX, y: this.state.transY });

      this.state.clientX = newCX;
      this.state.clientY = newCY;
    }

    document.addEventListener("pointermove", onmove);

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
    toggler.classList.add("floating-window-toggler");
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
    toggler.style.marginLeft = "124.4px";
    toggler.style.cursor = "pointer";

    const togglerChevrons = Array.from(toggler.children[0]!.children[0]!.children);
    gsap.set(togglerChevrons, { transformOrigin: "50% 50%" });

    const ontoggle = () => {
      this.state.collapsed = !this.state.collapsed;

      gsap.to(this.floatingWindow, {
        width: this.state.collapsed ? 128 : 208,
        height: this.state.collapsed ? 56.4 : 308.8,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });

      gsap.to(collapsiblesWrapper, {
        scale: this.state.collapsed ? 0 : 1,
        opacity: this.state.collapsed ? 0 : 1,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });

      gsap.to(confirm, {
        left: this.state.collapsed ? "85px" : "0.8rem",
        duration: 0.4
      });

      console.log(confirm.style.cssText);

      gsap.to(toggler, {
        marginLeft: this.state.collapsed ? "5px" : "124.4px",
        duration: 0.3
      });

      gsap.to(togglerChevrons, {
        scale: this.state.collapsed ? -1 : 1,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });
    }

    toggler.addEventListener("click", ontoggle);

    topBar.append(toggler);
    //Expand/Collapse End

    //Activation & Shape Start
    const collapsiblesWrapper = document.createElement("div");
    Object.assign(collapsiblesWrapper.style, {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      gap: "1.5rem",

      zIndex: "1"
    });

    const activationConfig = document.createElement("div");
    activationConfig.classList.add("activation-config");
    activationConfig.style.userSelect = "none";

    const activationLabel = document.createElement("label");
    activationLabel.textContent = "Activation";
    activationLabel.style.fontSize = "var(--fs-m)";

    activationConfig.append(activationLabel);

    const activationDropdown = new DropdownUI({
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

    activationDropdown.on("change", (value: string) => {
      for (const callback of this.listeners["beforeActivationChange"]) {
        callback(value);
      }
    })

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

    const numberInputConfig = {
      root: shapeNumberInputs,

      stylesObject: { color: "#fff" },

      initial: 1, min: 1, max: 1000
    };

    const forward = new NumberInputUI(numberInputConfig);
    const vertical = new NumberInputUI(numberInputConfig);
    const horizontal = new NumberInputUI(numberInputConfig);

    forward.on("beforeChange", (next: number) => {
      const v = vertical.value;
      const h = horizontal.value;

      if (next * v * h > 1000) return false;

      for (const callback of this.listeners["beforeShapeChange"]) {
        callback(next, v, h);
      }
      config.layerPreview.tweenShape(next, v, h);

      return true;
    });
    vertical.on("beforeChange", (next: number) => {
      const f = forward.value;
      const h = horizontal.value;

      if (f * next * h > 1000) return false;

      for (const callback of this.listeners["beforeShapeChange"]) {
        callback(f, next, h);
      }
      config.layerPreview.tweenShape(f, next, h);

      return true;
    });
    horizontal.on("beforeChange", (next: number) => {
      const f = forward.value;
      const v = vertical.value;

      if (f * v * next > 1000) return false;

      for (const callback of this.listeners["beforeShapeChange"]) {
        callback(f, v, next);
      }
      config.layerPreview.tweenShape(f, v, next);

      return true;
    });

    shapeConfig.append(shapeLabel, shapeNumberInputs);

    collapsiblesWrapper.append(activationConfig, shapeConfig);
    //Activation & Shape End

    //Confirm Start
    const confirm = document.createElement("button");
    confirm.classList.add("layer-creation-window-confirm")
    confirm.innerHTML = `
      <svg viewBox="0 0 32 32">
      <path d="M 11.186 24.722 L 27.166 6.862 M 11.186 24.722 L 2.726 16.262"
       stroke="#000" stroke-linecap="round" stroke-width="2.82"/>
      </svg>
    `;

    Object.assign(confirm.style, {
      position: "absolute",
      left: "0.8rem",
      bottom: "0.8rem",

      background: "radial-gradient(circle, #11aa11, #00ff00)",

      cursor: "pointer"
    });
    //Confirm End


    this.floatingWindow.append(topBar);
    this.floatingWindow.append(collapsiblesWrapper, confirm);

    document.body.append(this.floatingWindow);
  }


  on<E extends keyof LayerCreationWindowEvents>(event: E, callback: LayerCreationWindowEvents[E]) {
    this.listeners[event].push(callback);
  }


  tween(target: "root" | "collapsiblesWrapper" | "incollapsiblesWrapper", vars: gsap.TweenVars) {
    let index: number = 0;
    switch (target) {
      case "root":
        index = -1;
        break;

      case "collapsiblesWrapper":
        index = 1;
        break;

      case "incollapsiblesWrapper":
        index = 2;
        break;
    }

    gsap.to(index == -1 ? this.floatingWindow : this.floatingWindow.children[index]!, vars);
  }
}
