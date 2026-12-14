 import { Scene } from "@babylonjs/core/scene";

import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import "@babylonjs/core/Meshes/thinInstanceMesh";

import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

import { Color3 } from "@babylonjs/core/Maths/math.color";

import { Network, Layer, Connection } from "./network";


class NetworkRenderer {
  private scene: Scene;

  private activationMaterial: StandardMaterial;

  constructor(network: Network, scene: Scene) {
    this.scene = scene;

    this.activationMaterial = new StandardMaterial("hologramBlue", this.scene);
    this.activationMaterial.diffuseColor = new Color3(0.2, 0.6, 1.0);
    this.activationMaterial.emissiveColor = new Color3(0.05, 0.15, 0.25);

    this.activationMaterial.specularColor = new Color3(0, 0, 0);
    this.activationMaterial.specularPower = 1;
    this.activationMaterial.disableLighting = false;


    network.on("addLayer", layer => { this.createLayerMesh(layer); })
  }

  createLayerMesh(layer: Layer) {
    const layerMesh = CreateSphere(
    //       `0_${meshId}`,
    //       {
    //         diameter: 2,
    //         segments: 7,
    //       },
    //       this.scene
    //     );
    //     layerMesh.material = this.NeuronMaterial;
  }

  createConnectionMesh(connection: Connection) {

  }
}
