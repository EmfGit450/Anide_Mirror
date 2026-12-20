/*
  Floating window ui is here,
  a reusable floating window
*/

import { gsap } from "gsap";


interface FloatingWindowUIConfig {
  root: HTMLElement | string;

  children: HTMLElement[];
  attrs: {
    id: string | undefined,
    classlist: string[] | undefined
  } | undefined;

  styles: {
    root: object | undefined;
    collapsiblesWrapper: object | undefined;
    incollapsiblesWrapper: object | undefined;
  } | undefined;

  //unit is px
  collapsedWidth: number | undefined;
  collapsedHeight: number | undefined;
  expandedWidth: number | undefined;
  expandedHeight: number | undefined;

  startPos: { x: number, y: number };


  onDestroyCallback: () => void;
}

export class FloatingWindowUI {
  windowRoot: HTMLElement | null;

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


  onDestroyCallback: () => void;


  private floatingWindow: HTMLDivElement

  private draggerListenersDestroy: () => void;
  private togglerListenersDestroy: () => void;

  constructor(config: FloatingWindowUIConfig) {
    //Init Start
    this.windowRoot = (typeof config.root == "string")
      ? document.querySelector(config.root) as HTMLElement | null
      : config.root;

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

    this.floatingWindow = document.createElement("div");

    this.floatingWindow.classList.add("floating-window");
    if (config.attrs) {
      if (config.attrs.id) this.floatingWindow.setAttribute("id", config.attrs.id);
      if (config.attrs.classlist) config.attrs.classlist.forEach(classStr => { this.floatingWindow.classList.add(classStr); });
    }

    //Modifies styles set by css/ui-components.css
    if (config.styles) {
      Object.assign(this.floatingWindow.style, config.styles.root);
    }

    this.floatingWindow.style.position = "fixed";
    //to avoid conflicts between inline styles and gsap
    gsap.set(this.floatingWindow, { x: this.state.transX, y: this.state.transY });


    this.state.zIndex = parseInt(this.floatingWindow.style.zIndex);

    this.onDestroyCallback = config.onDestroyCallback;
    //Init End

    //Topbar
    const topBar = document.createElement("div");
    topBar.classList.add("topBar", "floating-window-no-collapse");
    Object.assign(topBar.style, {
      display: "flex",
      justifyContent: "space-between"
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

    this.draggerListenersDestroy = () => {
      document.removeEventListener("pointerdown", ondown, { capture: true });

      document.removeEventListener("pointermove", onmove);

      document.removeEventListener("pointerup", onup);
      document.removeEventListener("pointercancel", onup);
    }

    topBar.append(dragger);
    //Dragging End

    //Toggle & Destroy Bar
    const toggleDestroyBar = document.createElement("div");
    toggleDestroyBar.classList.add("toggleDestroyBar");
    Object.assign(toggleDestroyBar.style, {
      display: "flex",
      gap: "0.3rem"
    });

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
    toggler.style.cursor = "pointer";

    const togglerChevrons = Array.from(toggler.children[0]!.children[0]!.children);
    gsap.set(togglerChevrons, { transformOrigin: "50% 50%" });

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

    if (config.styles) {
      Object.assign(collapsiblesWrapper.style, config.styles.collapsiblesWrapper);
      Object.assign(incollapsiblesWrapper.style, config.styles.incollapsiblesWrapper);
    }

    const cWidth = config.collapsedWidth ?? 128;
    const cHeight = config.collapsedHeight ?? 54;

    const eWidth = config.expandedWidth ?? 208;
    const eHeight = config.expandedHeight ?? 272;

    const ontoggle = () => {
      this.state.collapsed = !this.state.collapsed;

      gsap.to(this.floatingWindow, {
        width: this.state.collapsed ? cWidth : eWidth,
        height: this.state.collapsed ? cHeight : eHeight,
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

      gsap.to(togglerChevrons, {
        scale: this.state.collapsed ? -1 : 1,
        duration: 0.3,
        ease: "circ.inOut",
        overwrite: "auto"
      });
    }

    toggler.addEventListener("click", ontoggle);

    this.togglerListenersDestroy = () => {
      toggler.removeEventListener("click", ontoggle);
    }

    toggleDestroyBar.append(toggler);
    //Expand/Collapse End

    //Destroy Start
    const destroyer = document.createElement("button");
    destroyer.classList.add("floating-window-destroyer");
    destroyer.innerHTML = `
      <svg viewBox="0 0 32 32">
        <g transform-origin="center" transform="scale(0.6)" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">
          <path d="M16 16 30 2" />
          <path d="M16 16 2 2" />
          <path d="M16 16 2 30" />
          <path d="M16 16 30 30" />
        </g>
      </svg>
    `;
    Object.assign(destroyer.style, {
      background: "radial-gradient(circle, #f55, #ff1603)",

      cursor: "pointer"
    });

    const ondestroy = () => {
      this.onDestroyCallback();

      destroyer.removeEventListener("click", ondestroy);
      this.destroyDraggerTogglerRoot();
    }

    destroyer.addEventListener("click", ondestroy);

    toggleDestroyBar.append(destroyer);
    //Destroy End

    topBar.append(toggleDestroyBar);
    this.floatingWindow.append(topBar);
    this.floatingWindow.append(collapsiblesWrapper, incollapsiblesWrapper);

    if (!this.windowRoot) {
      throw new Error(`FloatingWindowUI: no element matches "${config.root}"`);
    }
    this.windowRoot.append(this.floatingWindow);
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


  setOnDestroyCallback(callback: () => void) {
    this.onDestroyCallback = callback;
  }

  private destroyDraggerTogglerRoot() {
    this.draggerListenersDestroy();
    this.togglerListenersDestroy();

    gsap.to(this.floatingWindow, {
      scale: 0,
      transformOrigin: "0 0",
      ease: "circ.inOut",
      duration: 0.3,
      onComplete: () => {
        this.windowRoot!.removeChild(this.floatingWindow);
      }
    });
  }
}
