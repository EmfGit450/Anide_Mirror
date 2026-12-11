interface NumberInputConfig {
  rootSelector: string | undefined;
  rootElement: HTMLElement | undefined;

  stylesObject: object | undefined;

  initial: number;
  min: number | undefined;
  max: number | undefined;
}

export class NumberInputUI {
  private value: number;
  private min: number;
  private max: number;

  //called on hold start
  callbacks: {
    holdStart: () => void;
    beforeChange: (next: number) => boolean;
    holdEnd: () => void;
  }
  //called on hold end


  private incrementIntervalId: number | undefined;
  private incrementStartedAt: number = 0;

  private decrementIntervalId: number | undefined;
  private decrementStartedAt: number = 0;


  constructor(config: NumberInputConfig) {
    //Init Start
    this.value = config.initial ?? 1;

    this.min = config.min ?? -Infinity;
    this.max = config.max ?? Infinity;

    this.callbacks = {
      holdStart: () => {},
      //@ts-ignore
      beforeChange: (next: number) => true,
      holdEnd: () => {}
    }

    console.assert(
      (config.rootSelector == null) != (config.rootElement == null),
      "Either rootSelector or rootElement must be provided"
    );

    const numInputDiv = document.createElement("div");
    numInputDiv.classList.add("number-input");
    numInputDiv.innerHTML = `
      <button class="number-input-incrementer">
        <svg viewBox="0 0 6 6">
          <path d="M 1 5 L 3 3 M 3 3 L 5 5" stroke-linejoin="round" stroke-linecap="round" stroke="#fff"/>
        </svg>
      </button>

      <label class="number-input-value" class="number-input">${this.value}</label>

      <button class="number-input-decrementer">
        <svg viewBox="0 0 6 6" >
          <path d="M 1 5 L 3 3 M 3 3 L 5 5" stroke-linejoin="round" stroke-linecap="round" stroke="#fff" transform-origin="center" transform="rotate(180)"/>
        </svg>
      </button>
    `;

    if (config.rootSelector) document.querySelector(config.rootSelector!)!.append(numInputDiv);
    else config.rootElement!.append(numInputDiv);

    Object.assign(numInputDiv.style, config.stylesObject);

    const incrementer = numInputDiv.children[0]! as HTMLButtonElement;
    const valueEl = numInputDiv.children[1]!;
    const decrementer = numInputDiv.children[2]! as HTMLButtonElement;

    this.setValue = (num: number) => {
      this.value = Math.min(this.max, Math.max(this.min, num));
      valueEl.textContent = `${this.value}`;
    }
    //Init End

    //Incrementer Start
    const stopIncrementing = () => {
      if (this.incrementIntervalId !== undefined) clearTimeout(this.incrementIntervalId);
      this.incrementIntervalId = undefined;

      this.callbacks.holdEnd();

      document.removeEventListener("pointerup", stopIncrementing);
      document.removeEventListener("pointerleave", stopIncrementing);
      document.removeEventListener("pointercancel", stopIncrementing);
    };

    const incrementOnce = (): boolean => {
      if (this.value >= this.max) return false;

      const nextValue = this.value + 1;
      if (this.callbacks.beforeChange(nextValue) === false) return false;

      this.value = nextValue;
      valueEl!.textContent = String(this.value);
      return this.value < this.max;
    };

    const scheduleNextIncrement = (delay: number) => {
      this.incrementIntervalId = setTimeout(() => {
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

      this.callbacks.holdStart();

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

      this.callbacks.holdEnd();

      document.removeEventListener("pointerup", stopDecrementing);
      document.removeEventListener("pointerleave", stopDecrementing);
      document.removeEventListener("pointercancel", stopDecrementing);
    };

    const decrementOnce = (): boolean => {
      if (this.value <= this.min) return false;

      const nextValue = this.value - 1;
      if (this.callbacks.beforeChange(nextValue) === false) return false;

      this.value = nextValue;
      valueEl!.textContent = String(this.value);
      return this.value > this.min;
    };

    const scheduleNextDecrement = (delay: number) => {
      this.decrementIntervalId = setTimeout(() => {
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

      this.callbacks.holdStart();

      this.decrementStartedAt = performance.now();
      document.addEventListener("pointerup", stopDecrementing);
      document.addEventListener("pointerleave", stopDecrementing);
      document.addEventListener("pointercancel", stopDecrementing);

      scheduleNextDecrement(300);
    });
    //Decrementer End
  }

  getValue() {
    return this.value;
  }

  setValue: (num: number) => void;
}
