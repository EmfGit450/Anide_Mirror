import { gsap } from "gsap";

interface DropdownUIConfig {
  root: HTMLElement | string;

  stylesObject: object | undefined;

  initialValueIndex: number;
  options: string[];
}

export class DropdownUI {
  private value: string;

  private callback: () => void;

  private listToggled: boolean = false;

  constructor(config: DropdownUIConfig) {
    this.value = config.options[config.initialValueIndex] as string;
    this.callback = () => { };

    const dropdown = document.createElement("div");
    dropdown.classList.add("dropdown");

    dropdown.innerHTML = `
      <div class="dropdown-value-and-toggler">
        <span class="dropdown-value">${config.options[config.initialValueIndex]}</span>

        <button class="dropdown-toggler">
          <svg viewBox="0 0 6 6">
            <path d="M 3 1 L 1 3 L 3 5" stroke-linejoin="round" stroke-linecap="round" stroke="#000" fill="none" transform="translate(1, 0)"/>
          </svg>
        </button>
      </div>

      <div class="dropdown-item-list"></div>
    `;

    Object.assign(dropdown.style, config.stylesObject);

    const valueTogglerDiv = dropdown.children[0] as HTMLDivElement;

    const toggler = valueTogglerDiv.children[1] as HTMLButtonElement;

    const list = dropdown.children[1] as HTMLDivElement;

    config.options.forEach(option => {
      const item = document.createElement("span");
      item.classList.add("dropdown-list-option");

      if (option == config.options[config.initialValueIndex]) {
        item.classList.add("selected");
      }

      item.textContent = option;

      list.append(item);

      item.onclick = () => {
        if (item.classList.contains("selected")) return;

        item.classList.add("selected");

        for (let i = 0; i < list.children.length; i++) {
          if (list.children[i] == item) continue;

          if (list.children[i]!.classList.contains("selected")) {
            list.children[i]!.classList.remove("selected");
            break;
          }
        }

        this.value = item.textContent;
        valueTogglerDiv.children[0]!.textContent = this.value;

        this.callback();
      }
    });

    gsap.set(list, { transformOrigin: "50% 0%", scaleY: 0 });

    (list.children[0] as HTMLSpanElement).style.marginTop = "0.7rem";


    toggler.onclick = () => {
      this.listToggled = !this.listToggled;

      gsap.to(list, {
        scaleY: this.listToggled ? 1 : 0,
        opacity: this.listToggled ? 1 : 0,
        ease: "power1.inOut",
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to(toggler, {
        rotation: this.listToggled ? -90 : 0,
        ease: "power1.inout",
        duration: 0.01,
        overwrite: "auto"
      });
    }

    if (typeof config.root == "string") {
      const root = document.querySelector(config.root);
      if (!root) {
        throw new Error(`DropdownUI: no element matches ${config.root}`);
      }
      root.append(dropdown);
    }
    else {
      config.root.append(dropdown);
    }
  }

  getValue() {
    return this.value;
  }

  setCallback(callback: () => void) {
    this.callback = callback;
  }
}


export class ActivationDropdownUI {
  private value: string;

  private callback: () => void;

  private listToggled: boolean = false;

  constructor(config: DropdownUIConfig) {
    this.value = config.options[config.initialValueIndex] as string;
    this.callback = () => { };

    const dropdown = document.createElement("div");
    dropdown.classList.add("dropdown");

    dropdown.innerHTML = `
      <div class="dropdown-value-and-toggler">
        <span class="dropdown-value">${config.options[config.initialValueIndex]}</span>

        <button class="dropdown-toggler">
          <svg viewBox="0 0 6 6">
            <path d="M 3 1 L 1 3 L 3 5" stroke-linejoin="round" stroke-linecap="round" stroke="#000" fill="none" transform="translate(1, 0)"/>
          </svg>
        </button>
      </div>

      <div class="dropdown-item-list"></div>
    `;

    Object.assign(dropdown.style, config.stylesObject);

    const valueTogglerDiv = dropdown.children[0] as HTMLDivElement;

    const toggler = valueTogglerDiv.children[1] as HTMLButtonElement;

    const list = dropdown.children[1] as HTMLDivElement;

    config.options.forEach(option => {
      const item = document.createElement("span");
      item.classList.add("dropdown-list-option");

      if (option == config.options[config.initialValueIndex]) {
        item.classList.add("selected");
      }

      item.textContent = option;

      list.append(item);

      item.onclick = () => {
        if (item.classList.contains("selected")) return;

        item.classList.add("selected");

        for (let i = 0; i < list.children.length; i++) {
          if (list.children[i] == item) continue;

          if (list.children[i]!.classList.contains("selected")) {
            list.children[i]!.classList.remove("selected");
            break;
          }
        }

        this.value = item.textContent;
        valueTogglerDiv.children[0]!.textContent = this.value;

        this.callback();
      }
    });

    gsap.set(list, { transformOrigin: "50% 0%", scaleY: 0 });

    (list.children[0] as HTMLSpanElement).style.marginTop = "0.7rem";


    const cancelClickList = (e: Event) => {
      const target = e.target as HTMLElement;

      const parentWindow = dropdown.parentElement!.parentElement!;

      if (
        list.contains(target) ||
        toggler.contains(target)
      ) return;
      if (!parentWindow.contains(target)) return;

      this.listToggled = false;
      document.removeEventListener("click", cancelClickList);

      gsap.to(list, {
        scaleY: 0,
        opacity: 0,
        ease: "power1.inOut",
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to(toggler, {
        rotation: 0,
        ease: "power1.inout",
        duration: 0.01,
        overwrite: "auto"
      });
    }

    toggler.onclick = () => {
      this.listToggled = !this.listToggled;

      if (this.listToggled) {
        document.addEventListener("pointerdown", cancelClickList);
      }
      else if (!this.listToggled) {
        document.removeEventListener("pointerdown", cancelClickList);
      }

      gsap.to(list, {
        scaleY: this.listToggled ? 1 : 0,
        opacity: this.listToggled ? 1 : 0,
        ease: "power1.inOut",
        duration: 0.3,
        overwrite: "auto"
      });
      gsap.to(toggler, {
        rotation: this.listToggled ? -90 : 0,
        ease: "power1.inout",
        duration: 0.01,
        overwrite: "auto"
      });
    }

    if (typeof config.root == "string") {
      const root = document.querySelector(config.root);
      if (!root) {
        throw new Error(`ActivationDropdownUI: no element matches ${config.root}`);
      }
      root.append(dropdown);
    }
    else {
      config.root.append(dropdown);
    }
  }

  getValue() {
    return this.value;
  }

  setCallback(callback: () => void) {
    this.callback = callback;
  }
}
