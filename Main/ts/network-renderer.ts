/*
  This file takes a network and renders it
  handles forward direction, and communicates with ui
*/

import { Scene } from "@babylonjs/core/scene";

import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import "@babylonjs/core/Meshes/thinInstanceMesh";

import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

import { Vector3, Quaternion } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";

import { gsap } from "gsap";

import { Network, Layer, Connection } from "./network";


export const enum ForwardDirection {
  PositiveX, NegativeX,
  PositiveY, NegativeY,
  PositiveZ, NegativeZ,
}


const DIRECTION_YAW_PITCH = [
  { yaw: 0, pitch: 0 },
  { yaw: Math.PI, pitch: 0 },
  { yaw: 0, pitch: Math.PI / 2 },
  { yaw: 0, pitch: -Math.PI / 2 },
  { yaw: -Math.PI / 2, pitch: 0 },
  { yaw: Math.PI / 2, pitch: 0 },
]


export class NetworkRenderer {
  private scene: Scene;
  private rootNode: TransformNode;

  private layerMaterial: StandardMaterial;

  private state: {
    forwardDirection: ForwardDirection;

    forwardDirTweening: boolean;
  } = {
    forwardDirection: ForwardDirection.PositiveX,

    forwardDirTweening: false
  };

  constructor(network: Network, scene: Scene) {
    this.scene = scene;

    this.rootNode = new TransformNode("network root", this.scene);
    this.rootNode.rotationQuaternion = Quaternion.Identity();


    this.layerMaterial = new StandardMaterial("layer material", this.scene);
    this.layerMaterial.diffuseColor = new Color3(0.2, 0.6, 1.0);
    this.layerMaterial.emissiveColor = new Color3(0.05, 0.15, 0.25);

    this.layerMaterial.specularColor = Color3.Black();
    this.layerMaterial.specularPower = 1;
    this.layerMaterial.disableLighting = false;


    // network.on("addLayer", layer => { this.createLayerMesh(layer); })
  }


  setForwardDirection(dir: ForwardDirection) {
    if (this.state.forwardDirection === dir) return;
    if (this.state.forwardDirTweening) return;

    const current = DIRECTION_YAW_PITCH[this.state.forwardDirection];
    const target = DIRECTION_YAW_PITCH[dir];

    const proxy = { yaw: current!.yaw, pitch: current!.pitch };

    const tl = gsap.timeline({
      onStart: () => { this.state.forwardDirTweening = true; },
      onComplete: () => { this.state.forwardDirTweening = false; },
      onUpdate: () => {
        this.rootNode.rotationQuaternion = Quaternion.RotationAxis(Vector3.Up(), proxy.yaw).multiply(Quaternion.RotationAxis(Vector3.Forward(), proxy.pitch));
      },
    });

    if (target!.yaw !== current!.yaw) {
      tl.to(proxy, { yaw: target!.yaw, duration: 0.6, ease: "circ.inOut" });
    }
    if (target!.pitch !== current!.pitch) {
      tl.to(proxy, { pitch: target!.pitch, duration: 0.6, ease: "circ.inOut" });
    }

    this.state.forwardDirection = dir;
  }


  // createLayerMesh(layer: Layer) {
  //   const layerMesh = CreateSphere(`layer`, {
  //     diameter: 2,
  //     segments: 7,
  //   }, this.scene);
  //   layerMesh.material = this.layerMaterial;
  // }

  // createConnectionMesh(connection: Connection) {

  // }
}
