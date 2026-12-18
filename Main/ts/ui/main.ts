import { gsap } from "gsap";


import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";


import { FloatingWindowUI } from "./floating-window";
import { DropdownUI } from "./dropdown";
import { NumberInputUI } from "./number-input";


import { NetworkRenderer, ForwardDirection } from "../network-renderer";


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

  networkRenderer: NetworkRenderer;

  utilLayer: UtilityLayerRenderer;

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

  actions: {
    addLayer: HTMLButtonElement;
  }

  utilLayer: UtilityLayerRenderer;

  layerCreationWindow: FloatingWindowUI;

  settings: {
    forwardDirButtons: {
      px: HTMLButtonElement, nx: HTMLButtonElement,
      py: HTMLButtonElement, ny: HTMLButtonElement,
      pz: HTMLButtonElement, nz: HTMLButtonElement,
    };
  }
}


interface UIState {
  settings: {
    panelToggled: boolean; //whether the settings menu is shown or not
    lightMode: boolean;
  }

  builder: {
    panelToggled: boolean;

    layerCreation: {
      toggled: boolean; //whether the window is toggled or not
      activation: string;
      shape: {
        f: number;
        v: number;
        h: number;
      };
    }

    settings: {
      forwardDirection: ForwardDirection;
    };
  }
}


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

        layerCreation: {
          toggled: false,
          activation: "Linear",
          shape: { f: 1, v: 1, h: 1 }
        },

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

    //For FloatingWindowUI's children - layer creation window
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

    this.builderUI = {
      root: document.querySelector(builderConfig.rootSelector)!,
      toggler: document.querySelector(builderConfig.togglerSelector)!,

      actions: {
        addLayer: document.querySelector(builderConfig.actionButtonSelectors.addLayerSelector)!
      },

      utilLayer: builderConfig.utilLayer,

      layerCreationWindow: new FloatingWindowUI({
        root: "body",

        children: [activationConfig, shapeConfig],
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

            zIndex: 3,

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

        collapsedWidth: undefined, collapsedHeight: 54,
        expandedWidth: undefined, expandedHeight: 304,

        startPos: {
          x: 86,
          y: 84,
        },


        onDestroyCallback: () => {}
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
    //Init End

    //Panel Togglers Start
    this.settingsUI.toggler.addEventListener("click", () => {
      this.state.settings.panelToggled = !this.state.settings.panelToggled;

      gsap.to(this.settingsUI.root, {
        xPercent: this.state.settings.panelToggled ? 0 : 100,
        duration: 0.3,
        ease: "expo.inOut",
        overwrite: "auto"
      });
      gsap.to(this.settingsUI.toggler.parentElement, {
        x: () => (this.state.settings.panelToggled ? -this.settingsUI.root.offsetWidth : 0),
        duration: 0.3,
        ease: "expo.inOut",
        overwrite: "auto"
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
        ease: "circ.inOut",
        overwrite: "auto"
      });
      gsap.to(this.builderUI.toggler.parentElement, {
        x: () => (this.state.builder.panelToggled ? this.builderUI.root.offsetWidth : 0),
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });
    });

    window.addEventListener("resize", () => {
      gsap.set(this.builderUI.toggler.parentElement, {
        x: this.state.builder.panelToggled ? this.builderUI.root.offsetWidth : 0
      });
    });
    //Panel Togglers End

    //Builder Start

    //Forward Direction Start
    const forwardDirButtons = this.builderUI.settings.forwardDirButtons;

    forwardDirButtons.px.addEventListener("click", () => { builderConfig.networkRenderer.setForwardDirection(ForwardDirection.PositiveX); });
    forwardDirButtons.py.addEventListener("click", () => { builderConfig.networkRenderer.setForwardDirection(ForwardDirection.PositiveY); });
    forwardDirButtons.pz.addEventListener("click", () => { builderConfig.networkRenderer.setForwardDirection(ForwardDirection.PositiveZ); });
    forwardDirButtons.nx.addEventListener("click", () => { builderConfig.networkRenderer.setForwardDirection(ForwardDirection.NegativeX); });
    forwardDirButtons.ny.addEventListener("click", () => { builderConfig.networkRenderer.setForwardDirection(ForwardDirection.NegativeY); });
    forwardDirButtons.nz.addEventListener("click", () => { builderConfig.networkRenderer.setForwardDirection(ForwardDirection.NegativeZ); });
    //Forward Direction End

    //Create Layer Button Start
    this.builderUI.actions.addLayer.addEventListener("click", () => {
      console.log(this.state.builder);
      this.state.builder.layerCreation.toggled = !this.state.builder.layerCreation.toggled;

      this.builderUI.layerCreationWindow.tween("root", {
        scale: this.state.builder.layerCreation.toggled ? 1 : 0,
        ease: "circ.inOut",
        duration: 0.3
      });

      const state = this.builderUI.layerCreationWindow.getState();
      console.log(
        "cX: ", state.clientX,
        "\ncY: ", state.clientY,
        "\ncX: ", state.transX,
        "\ncY: ", state.transY
      );
    });
    //Create Layer Button End

    //Layer Creation Window Start
    this.builderUI.layerCreationWindow.tween("root", { scale: 0, duration: 0 });

    //Activation Start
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

    activationDropdown.setCallback(() => {
      this.state.builder.layerCreation.activation = activationDropdown.getValue();
    });
    //Activation End

    //Shape Start
    const numberInputConfig = {
      root: shapeNumberInputs,

      stylesObject: { color: "#fff" },

      initial: 1, min: 1, max: 1000
    };

    const forward = new NumberInputUI(numberInputConfig);
    const vertical = new NumberInputUI(numberInputConfig);
    const horizontal = new NumberInputUI(numberInputConfig);

    forward.callbacks.beforeChange = ((next: number) => {
      const v = vertical.getValue();
      const h = horizontal.getValue();

      if (next * v * h > 1000) return false;
      else {
        this.state.builder.layerCreation.shape.f = next;
        return true;
      }
    });
    vertical.callbacks.beforeChange = ((next: number) => {
      const f = forward.getValue();
      const h = horizontal.getValue();

      if (f * next * h > 1000) return false;
      else {
        this.state.builder.layerCreation.shape.v = next;
        return true;
      }
    });
    horizontal.callbacks.beforeChange = ((next: number) => {
      const f = forward.getValue();
      const v = vertical.getValue();

      if (f * v * next > 1000) return false;
      else {
        this.state.builder.layerCreation.shape.h = next;
        return true;
      }
    });
    //Shape End

    //Position Start

    //Position End

    //Layer Creation Window End

    //Builder End
  }

}
