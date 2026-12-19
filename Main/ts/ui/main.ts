import { gsap } from "gsap";


import { type Scene } from "@babylonjs/core/scene";
import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";


import { LayerCreationWindowUI } from "./layer-creation-window";

import { LayerPreview } from "./layer-preview";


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

  scene: Scene;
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

  layerCreationWindow: LayerCreationWindowUI;
  layerPreview: LayerPreview;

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
      toggled: boolean; //whether the window and preview is toggled or not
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


    this.builderUI = {
      root: document.querySelector(builderConfig.rootSelector)!,
      toggler: document.querySelector(builderConfig.togglerSelector)!,

      actions: {
        addLayer: document.querySelector(builderConfig.actionButtonSelectors.addLayerSelector)!
      },

      layerCreationWindow: new LayerCreationWindowUI({
        startPos: { x: 86, y: 84 }
      }),
      layerPreview: new LayerPreview(builderConfig.scene, builderConfig.utilLayer),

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
      this.state.builder.layerCreation.toggled = !this.state.builder.layerCreation.toggled;

      this.builderUI.layerCreationWindow.tween("root", {
        scale: this.state.builder.layerCreation.toggled ? 1 : 0,
        ease: "circ.inOut",
        duration: 0.3
      });

      this.builderUI.layerPreview.toggle();
    });
    //Create Layer Button End

    //Layer Creation Window Start
    this.builderUI.layerCreationWindow.tween("root", { scale: 0, duration: 0 });

    //Activation Start

    //Activation End

    //Shape Start

    // forward.callbacks.beforeChange = ((next: number) => {
    //   const v = vertical.getValue();
    //   const h = horizontal.getValue();

    //   if (next * v * h > 1000) return false;

    //   this.state.builder.layerCreation.shape.f = next;
    //   this.builderUI.layerPreview.tweenShape(next, v, h);

    //   return true;
    // });
    // vertical.callbacks.beforeChange = ((next: number) => {
    //   const f = forward.getValue();
    //   const h = horizontal.getValue();

    //   if (f * next * h > 1000) return false;

    //   this.state.builder.layerCreation.shape.v = next;
    //   this.builderUI.layerPreview.tweenShape(f, next, h);

    //   return true;
    // });
    // horizontal.callbacks.beforeChange = ((next: number) => {
    //   const f = forward.getValue();
    //   const v = vertical.getValue();

    //   if (f * v * next > 1000) return false;

    //   this.state.builder.layerCreation.shape.h = next;
    //   this.builderUI.layerPreview.tweenShape(f, v, next);

    //   return true;
    // });
    //Shape End

    //Position Start
    this.builderUI.layerPreview
    //Position End

    //Layer Creation Window End

    //Builder End
  }

}
