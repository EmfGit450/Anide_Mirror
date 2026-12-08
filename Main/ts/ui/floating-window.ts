import { NumberInputUI } from "./number-input";
import { ActivationDropdownUI } from "./dropdown";

interface FloatingWindowUIConfig {
  rootSelector: string;

  children: HTMLElement[];
  attrs: {
    id: string | undefined,
    classlist: string[] | undefined
  } | undefined;
  stylesObject: object | undefined;

  startPos: { x: number, y: number };
}

export class FloatingWindowUI {
  state: {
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
    this.state = {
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

    this.state.zIndex = parseInt(floatingWindow.style.zIndex);

    floatingWindow.style.transform = `translate(${this.state.transX}px, ${this.state.transY}px)`;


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

    floatingWindow.append(dragger, ...config.children);

    document.querySelector(config.rootSelector)!.append(floatingWindow);
  }
}


interface LayerCreationWindowsUIConfig {
  maxWindows: number;
  baseZindex: number;

  spawnStartPos: { x: number, y: number };
}

export class LayerCreationWindowsUI {
  windows: FloatingWindowUI[];

  windowCount: number;

  maxWindows: number;
  baseZindex: number;

  spawnStartPos: { x: number, y: number };

  constructor(config: LayerCreationWindowsUIConfig) {
    this.windows = [];

    this.windowCount = 0;

    this.maxWindows = config.maxWindows;
    this.baseZindex = config.baseZindex;

    this.spawnStartPos = config.spawnStartPos;
  }

  /*
    Full pipeline is
    1. HTML Creation(ActivationConfig, ShapeConfig, LayerIndicator)
    2. Create the floating window ui
    3. Create Activation Dropdown UI
    4. Create the number input uis for the shape
    5. Create the layer preview mesh(BABYLON.CreateBox)
    6. Create the gizmo mesh
    7. Create the gizmo and attach it to the layer preview mesh
    8. setup -> on dragging the gizmo of the current mesh,
         - randomColor = generateRandomColor();
         - change the color of indicator to randomColor
         - change layerPreview.material.diffuseColor to randomColor
             -> on deselect, make everything gray

      The random color helps in indentification.

    Changes may be made
  */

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

    shapeConfig.append(shapeLabel, shapeNumberInputs);

    const layerPreviewIndicator = document.createElement("div");
    Object.assign(layerPreviewIndicator.style, {
      flexShrink: "0",
      width: "1.3rem",
      height: "1.3rem",
      borderRadius: "1rem",

      background: "#313131",
      boxShadow: "0 0 1rem #212121"
    });

    const floatingWindow = new FloatingWindowUI({
      rootSelector: "body",

      children: [
        activationConfig, shapeConfig, layerPreviewIndicator
      ],
      attrs: undefined,

      stylesObject: {
        display: "flex",
        flexDirection: "column",
        gap: "1.5rem",

        height: "19rem",

        zIndex: this.baseZindex + 1
      },

      startPos: {
        x: this.spawnStartPos.x,
        y: this.spawnStartPos.y,
      }
    });

    //
    floatingWindow.data = {
      activation: "Linear",
      shape: { f: 1, v: 1, h: 1 }
    };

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

    const numberInputConfig = {
      rootSelector: undefined,
      rootElement: shapeNumberInputs,

      stylesObject: { color: "#fff" },

      initial: 1, min: 1, max: 1000
    };

    const forward = new NumberInputUI(numberInputConfig);
    const vertical = new NumberInputUI(numberInputConfig);
    const horizontal = new NumberInputUI(numberInputConfig);

    forward.setCallback((next: number) => {
      const v = vertical.getValue();
      const h = horizontal.getValue();

      if (next * v * h > 1000) return false;
      else {
        floatingWindow.data.shape.f = next;
        return true;
      }
    });
    vertical.setCallback((next: number) => {
      const f = forward.getValue();
      const h = horizontal.getValue();

      if (f * next * h > 1000) return false;
      else {
        floatingWindow.data.shape.v= next;
        return true;
      }
    });
    horizontal.setCallback((next: number) => {
      const f = forward.getValue();
      const v = vertical.getValue();

      if (f * v * next > 1000) return false;
      else {
        floatingWindow.data.shape.h = next;
        return true;
      }
    });

    this.windowCount++;
    this.windows.push(floatingWindow);
  }
}
