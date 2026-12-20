/*
  This file is where the ui components are linked together
  the ui class
*/

import { gsap } from "gsap";


import { type Scene } from "@babylonjs/core/scene";
import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";


import { createButton } from "./button";

import { LayerCreationWindowUI } from "./layer-creation-window";

import { LayerPreview } from "./layer-preview";


import { NetworkRenderer, ForwardDirection } from "../network-renderer";


interface SettingsConfig {
  toggler: HTMLButtonElement | string;
}

interface BuilderConfig {
  toggler: HTMLButtonElement | string;

  networkRenderer: NetworkRenderer;

  scene: Scene;
  utilLayer: UtilityLayerRenderer;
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
      root: document.querySelector(".settings-menu-panel")!,
      toggler: typeof settingsConfig.toggler == "string"
        ? document.querySelector(settingsConfig.toggler)!
        : settingsConfig.toggler,

      settings: {
        themeToggle: document.createElement("button") //need functionality later
      }
    }


    const layerPreview = new LayerPreview(builderConfig.scene, builderConfig.utilLayer);

    this.builderUI = {
      root: document.querySelector(".builder-panel")!,
      toggler: typeof builderConfig.toggler == "string"
        ? document.querySelector(builderConfig.toggler)!
        : builderConfig.toggler,

      actions: {
        addLayer: createButton(`
          <svg viewBox="0 0 32 32">
            <path
              d="M 5 5 A 2.5 2.5 0 1 0 0 5 A 2.5 2.5 0 1 0 5 5
                 M 10.5 4 A 2.5 2.5 0 1 0 5.5 4 A 2.5 2.5 0 1 0 10.5 4
                 M 16 3 A 2.5 2.5 0 1 0 11 3 A 2.5 2.5 0 1 0 16 3
                 M 21.5 2 A 2.5 2.5 0 1 0 16.5 2 A 2.5 2.5 0 1 0 21.5 2
                 M 5 10.5 A 2.5 2.5 0 1 0 0 10.5 A 2.5 2.5 0 1 0 5 10.5
                 M 10.5 9.5 A 2.5 2.5 0 1 0 5.5 9.5 A 2.5 2.5 0 1 0 10.5 9.5
                 M 16 8.5 A 2.5 2.5 0 1 0 11 8.5 A 2.5 2.5 0 1 0 16 8.5
                 M 21.5 7.5 A 2.5 2.5 0 1 0 16.5 7.5 A 2.5 2.5 0 1 0 21.5 7.5
                 M 5 16 A 2.5 2.5 0 1 0 0 16 A 2.5 2.5 0 1 0 5 16
                 M 10.5 15 A 2.5 2.5 0 1 0 5.5 15 A 2.5 2.5 0 1 0 10.5 15
                 M 16 14 A 2.5 2.5 0 1 0 11 14 A 2.5 2.5 0 1 0 16 14
                 M 21.5 13 A 2.5 2.5 0 1 0 16.5 13 A 2.5 2.5 0 1 0 21.5 13
                 M 5 21.5 A 2.5 2.5 0 1 0 0 21.5 A 2.5 2.5 0 1 0 5 21.5
                 M 10.5 20.5 A 2.5 2.5 0 1 0 5.5 20.5 A 2.5 2.5 0 1 0 10.5 20.5
                 M 16 19.5 A 2.5 2.5 0 1 0 11 19.5 A 2.5 2.5 0 1 0 16 19.5
                 M 21.5 18.5 A 2.5 2.5 0 1 0 16.5 18.5 A 2.5 2.5 0 1 0 21.5 18.5"
              transform-origin="center"
              transform="translate(6.5, 6) scale(1.25)"
            />
          </svg>
        `).button
      },

      layerCreationWindow: new LayerCreationWindowUI({
        startPos: { x: 86, y: 84 },

        layerPreview
      }),
      layerPreview,

      settings: {
        forwardDirButtons: {
          px: createButton("").button, nx: createButton("").button,
          py: createButton("").button, ny: createButton("").button,
          pz: createButton("").button, nz: createButton("").button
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
    const forwardDirButtons = Object.values(this.builderUI.settings.forwardDirButtons);

    const plusSVGString = `
      <svg viewBox="0 0 24 24">
        <path
          d="M 3 12 L 21 12 M 12 3 L 12 21"
          stroke="#fff"
          stroke-linecap="round"
          stroke-width="3"
        />
      </svg>
    `;

    const minusSVGString = `
      <svg viewBox="0 0 24 24">
        <path
          d="M 4 12 L 20 12"
          stroke="#fff"
          stroke-linecap="round"
          stroke-width="3"
        />
      </svg>
    `;

    for (let i = 0; i < 6; i++) {
      switch (i) {
        case 0:
          forwardDirButtons[i]!.setAttribute("id", "px-dir");
          break;
        case 3:
          forwardDirButtons[i]!.setAttribute("id", "nx-dir");
          break;
        case 1:
          forwardDirButtons[i]!.setAttribute("id", "py-dir");
          break;
        case 4:
          forwardDirButtons[i]!.setAttribute("id", "ny-dir");
          break;
        case 2:
          forwardDirButtons[i]!.setAttribute("id", "pz-dir");
          break;
        case 5:
          forwardDirButtons[i]!.setAttribute("id", "nz-dir");
          break;
      }

      if (i < 3) {
        forwardDirButtons[i]!.querySelector(".btn-icon")!.innerHTML = plusSVGString;
      }
      else {
        forwardDirButtons[i]!.querySelector(".btn-icon")!.innerHTML = minusSVGString;
      }

      document.querySelector(".forward-dir-options")!.append(forwardDirButtons[i]!);

      forwardDirButtons[i]!.addEventListener("click", () => {
        /*
          Buttons are created px, py, pz, nx, ...
          but the enum for forward dir is enumerated px, nx, py, ...
          the formula maps one to the to other
        */

        builderConfig.networkRenderer.setForwardDirection((i == 5 ? 5 : (2 * i) % 5) as ForwardDirection);
      });
    }
    //Forward Direction End

    //Create Layer Button Start
    document.querySelector(".editor-menu")!.append(this.builderUI.actions.addLayer);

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
    this.builderUI.layerCreationWindow.on("beforeActivationChange", (value: string) => {
      this.state.builder.layerCreation.activation = value;
    });
    //Activation End

    //Shape Start
    this.builderUI.layerCreationWindow.on("beforeShapeChange", (f, v, h) => {
      this.state.builder.layerCreation.shape = { f, v, h };
    });
    //Shape End

    //Position Start
    this.builderUI.layerPreview
    //Position End

    //Layer Creation Window End

    //Builder End
  }

}
