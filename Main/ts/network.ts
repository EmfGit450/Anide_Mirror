const enum ConnectionType {
  Dense = 100,
  ResidualPad,
  ResidualTransform,
}

const enum ActivationType {
  Linear = 1,
  Sigmoid,
  Tanh,
  Mish,
  Swish,
  Softplus,
  ReLU,
  LeakyReLU, //alpha = 0.1
  GELU,
  ELU,
  Softmax,
}

export interface Connection {
  type: ConnectionType;
  input: Layer;
  output: Layer;
}

export interface Layer {
  activation: ActivationType;
  shape: number[]; //[forward, vertical, horizontal], prod(shape) is size
}


export type NetworkEvents = {
  addLayer: Layer;
  addConnection: Connection;
}


export class Network {
  private layers: Layer[] = [];
  private connections: Connection[] = [];

  private _layerCount: number = 0;
  private _connectionCount: {
    dense: number,
    residualPad: number,
    residualTransform: number
  } = {
    dense: 0,
    residualPad: 0,
    residualTransform: 0
  };


  private listeners: Map<keyof NetworkEvents, ((data: any) => void)[]> = new Map();


  constructor() {
    this.listeners.set("addLayer", []);
    this.listeners.set("addConnection", []);
  }


  on<E extends keyof NetworkEvents>(event: E, callback: (payload: NetworkEvents[E]) => void): void {
    this.listeners.get(event)!.push(callback);
  }


  get layerCount() { return this._layerCount; }

  get connectionCount() { return this._connectionCount; }

  addLayer(layer: Layer) {
    this.layers.push(layer);
    this._layerCount++;

    for (const callback of this.listeners.get("addLayer")!) {
      callback(layer);
    }
  }

  addConnection(connection: Connection) {
    this.connections.push(connection);
    switch (connection.type) {
      case ConnectionType.Dense:
        this._connectionCount.dense++;
        break;
      case ConnectionType.ResidualPad:
        this._connectionCount.residualPad++;
        break;
      case ConnectionType.ResidualTransform:
        this._connectionCount.residualTransform++;
        break;
    }

    for (const callback of this.listeners.get("addConnection")!) {
      callback(connection);
    }
  }


}
