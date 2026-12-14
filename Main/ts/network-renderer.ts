import { Network } from "./network";

class NetworkRenderer {
  private interval: number;

  constructor(network: Network, tickInterval: number = 2) {
    this.interval = window.setInterval(() => {
      if (network.rendererCommandQueue.length != 0) {
        const command = network.rendererCommandQueue[0]!;

        switch (command.command) {
          case "addLayer": break;
          case "addConnection": break;
        }
      }
    }, tickInterval);
  }
}
