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

interface Connection {
  type: ConnectionType;
  input: Layer;
  output: Layer;
}

interface Layer {
  activation: ActivationType;
  shape: number[]; //[forward, vertical, horizontal], prod(shape) is size
}


export type NetworkRendererCommand =
  { command: "addLayer", data: Layer } |
  { command: "addConnection", data: Connection }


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
  }

  private _rendererCommandQueue: NetworkRendererCommand[] = [];

  constructor() { }


  get rendererCommandQueue() { return this._rendererCommandQueue; }

  commandExecuted() { this._rendererCommandQueue.splice(0, 1); }


  get layerCount() { return this._layerCount; }
  get connectionCount() { return this._connectionCount; }

  addLayer(layer: Layer) {
    this.layers.push(layer);
    this._rendererCommandQueue.push(
      { command: "addLayer", data: layer }
    );
  }
  addConnection(connection: Connection) {
    this.connections.push(connection);
    this._rendererCommandQueue.push(
      { command: "addConnection", data: connection }
    );
  }


}
