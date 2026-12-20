/*
  This file is where number input ui is
  it is a component of sorts
*/

type NumberInputEvents = {
  holdStart: () => void;
  holdEnd: () => void;
  beforeChange: (next: number) => boolean;
}


interface NumberInputConfig {
  root: HTMLElement | string;

  stylesObject: object | undefined;

  initial: number;
  min: number | undefined;
  max: number | undefined;
}

export class NumberInputUI {
  private _value: number;
  private min: number;
  private max: number;

  private listeners: { [E in keyof NumberInputEvents]: NumberInputEvents[E][] } = {
    holdStart: [],
    beforeChange: [],
    holdEnd: []
  }


  private incrementIntervalId: number | undefined;
  private incrementStartedAt: number = 0;

  private decrementIntervalId: number | undefined;
  private decrementStartedAt: number = 0;


  private valueEl: HTMLLabelElement;


  constructor(config: NumberInputConfig) {
    //Init Start
    this._value = config.initial ?? 1;

    this.min = config.min ?? -Infinity;
    this.max = config.max ?? Infinity;

    const numInputDiv = document.createElement("div");
    numInputDiv.classList.add("number-input");

    const incrementer = document.createElement("button");
    incrementer.classList.add("number-input-incrementer");
    incrementer.innerHTML = `
      <svg viewBox="0 0 6 6">
        <path d="M 1 5 L 3 3 M 3 3 L 5 5" stroke-linejoin="round" stroke-linecap="round" stroke="#fff"/>
      </svg>
    `;

    const valueEl = document.createElement("label");
    valueEl.classList.add("number-input-value");
    valueEl.textContent = `${this._value}`;

    const decrementer = document.createElement("button");
    decrementer.classList.add("number-input-decrementer");
    decrementer.innerHTML = `
      <svg viewBox="0 0 6 6">
        <path d="M 1 5 L 3 3 M 3 3 L 5 5" stroke-linejoin="round" stroke-linecap="round" stroke="#fff" transform-origin="center" transform="rotate(180)"/>
      </svg>
    `;

    numInputDiv.append(incrementer, valueEl, decrementer);

    this.valueEl = valueEl;

    if (typeof config.root == "string") {
      const root = document.querySelector(config.root);
      if (!root) {
        throw new Error(`NumberInputUI: no element matches ${config.root}`);
      }
      root.append(numInputDiv);
    }
    else {
      config.root.append(numInputDiv);
    }

    Object.assign(numInputDiv.style, config.stylesObject);
    //Init End

    //Incrementer Start
    const stopIncrementing = () => {
      if (this.incrementIntervalId !== undefined) clearTimeout(this.incrementIntervalId);
      this.incrementIntervalId = undefined;

      for (const callback of this.listeners["holdEnd"]) {
        callback();
      }

      document.removeEventListener("pointerup", stopIncrementing);
      document.removeEventListener("pointerleave", stopIncrementing);
      document.removeEventListener("pointercancel", stopIncrementing);
    };

    const incrementOnce = (): boolean => {
      if (this._value >= this.max) return false;

      const nextValue = this._value + 1;

      for (const callback of this.listeners["beforeChange"]) {
        //if any of them return false, return false
        if (callback(nextValue) == false) return false;
      }

      this._value = nextValue;
      valueEl!.textContent = String(this._value);
      return this._value < this.max;
    };

    const scheduleNextIncrement = (delay: number) => {
      this.incrementIntervalId = window.setTimeout(() => {
        if (!incrementOnce()) {
          stopIncrementing();
          return;
        }

        const elapsed = performance.now() - this.incrementStartedAt;
        const interval = elapsed < 1100 ? 150
                       : elapsed < 1700 ? 30
                       : 8;

        scheduleNextIncrement(interval);
      }, delay);
    };

    incrementer.addEventListener("pointerdown", () => {
      stopIncrementing();

      if (!incrementOnce()) return;

      for (const callback of this.listeners["holdStart"]) {
        callback();
      }

      this.incrementStartedAt = performance.now();
      document.addEventListener("pointerup", stopIncrementing);
      document.addEventListener("pointerleave", stopIncrementing);
      document.addEventListener("pointercancel", stopIncrementing);

      scheduleNextIncrement(300);
    });
    //Incrementer End

    //Decrementer Start
    const stopDecrementing = () => {
      if (this.decrementIntervalId !== undefined) clearTimeout(this.decrementIntervalId);
      this.decrementIntervalId = undefined;

      for (const callback of this.listeners["holdEnd"]) {
        callback();
      }

      document.removeEventListener("pointerup", stopDecrementing);
      document.removeEventListener("pointerleave", stopDecrementing);
      document.removeEventListener("pointercancel", stopDecrementing);
    };

    const decrementOnce = (): boolean => {
      if (this._value <= this.min) return false;

      const nextValue = this._value - 1;

      for (const callback of this.listeners["beforeChange"]) {
        //if any of them return false, return false
        if (callback(nextValue) == false) return false;
      }

      this._value = nextValue;
      valueEl!.textContent = String(this._value);
      return this._value > this.min;
    };

    const scheduleNextDecrement = (delay: number) => {
      this.decrementIntervalId = window.setTimeout(() => {
        if (!decrementOnce()) {
          stopDecrementing();
          return;
        }

        const elapsed = performance.now() - this.decrementStartedAt;
        const interval = elapsed < 1100 ? 150
                       : elapsed < 1700 ? 30
                       : 8;

        scheduleNextDecrement(interval);
      }, delay);
    };

    decrementer.addEventListener("pointerdown", () => {
      stopDecrementing();

      if (!decrementOnce()) return;

      for (const callback of this.listeners["holdStart"]) {
        callback();
      }

      this.decrementStartedAt = performance.now();
      document.addEventListener("pointerup", stopDecrementing);
      document.addEventListener("pointerleave", stopDecrementing);
      document.addEventListener("pointercancel", stopDecrementing);

      scheduleNextDecrement(300);
    });
    //Decrementer End
  }


  on<E extends keyof NumberInputEvents>(event: E, callback: NumberInputEvents[E]) {
    this.listeners[event].push(callback);
  }


  get value() {
    return this._value;
  }

  set value(num: number) {
    this._value = Math.min(this.max, Math.max(this.min, num));
    this.valueEl.textContent = `${this._value}`;
  }
}
