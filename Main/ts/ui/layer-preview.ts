/*
  This file is for layer preview, it is part of the ui
  lives inside babylonjs
*/

import { gsap } from "gsap";


import { type Scene } from "@babylonjs/core/scene";

import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

import { type Mesh } from "@babylonjs/core/Meshes/mesh";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { CreateLathe } from "@babylonjs/core/Meshes/Builders/latheBuilder";
import "@babylonjs/core/Rendering/edgesRenderer";

import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

import { AxisDragGizmo } from "@babylonjs/core/Gizmos/axisDragGizmo";
import { UtilityLayerRenderer } from "@babylonjs/core/Rendering/utilityLayerRenderer";
import "@babylonjs/core/Culling/ray";

import { Quaternion, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";


export class LayerPreview {
  rootNode: TransformNode;
  gizmo: AxisDragGizmo;

  gizmoMesh: Mesh;
  gizmoLatheProfile: Vector3[];

  preview: Mesh;


  toggled: boolean = false;


  constructor(previewScene: Scene, utilLayer: UtilityLayerRenderer) {
    this.rootNode = new TransformNode("layer preview node", previewScene);
    this.rootNode.rotationQuaternion = Quaternion.Identity();

    this.gizmoLatheProfile = [
      new Vector3(0, 0, 0),
      new Vector3(0.001044209537760413, 0.0000684411090095168, 0),
      new Vector3(0.002070552360820166, 0.0002725933896874536, 0),
      new Vector3(0.0030614674589207184, 0.0006089637399097064, 0),
      new Vector3(0.004, 0.0010717967697244912, 0),
      new Vector3(0.004870091432069766, 0.0016531732776701184, 0),
      new Vector3(0.005656854249492381, 0.0023431457505076194, 0),
      new Vector3(0.006346826722329882, 0.0031299085679302344, 0),
      new Vector3(0.006928203230275509, 0.004, 0),
      new Vector3(0.007391036260090294, 0.004938532541079282, 0),
      new Vector3(0.007727406610312546, 0.005929447639179835, 0),
      new Vector3(0.007931558890990483, 0.006955790462239587, 0),
      new Vector3(0.008, 0.008, 0),
      new Vector3(0.008, 0.064, 0),
      new Vector3(0.008025151160427029, 0.06444785790441324, 0),
      new Vector3(0.008100288351272704, 0.06489008373582526, 0),
      new Vector3(0.008224466678766529, 0.06532111624782068, 0),
      new Vector3(0.008396124528390322, 0.06573553495647023, 0),
      new Vector3(0.008613103203086862, 0.06612812830606135, 0),
      new Vector3(0.008872674070127881, 0.06649395920743494, 0),
      new Vector3(0.00917157287525381, 0.0668284271247462, 0),
      new Vector3(0.009506040792565064, 0.06712732592987213, 0),
      new Vector3(0.009871871693938654, 0.06738689679691313, 0),
      new Vector3(0.010264465043529767, 0.06760387547160968, 0),
      new Vector3(0.010678883752179331, 0.06777553332123348, 0),
      new Vector3(0.011109916264174742, 0.06789971164872731, 0),
      new Vector3(0.011552142095586769, 0.06797484883957297, 0),
      new Vector3(0.012, 0.068, 0),
      new Vector3(0.02, 0.068, 0),
      new Vector3(0.020298084532352347, 0.06802233834754975, 0),
      new Vector3(0.020589510348821807, 0.06808885438842772, 0),
      new Vector3(0.020867767478235117, 0.06819806226419516, 0),
      new Vector3(0.021126640116127242, 0.068347522451368, 0),
      new Vector3(0.021360345475541838, 0.06853389625634035, 0),
      new Vector3(0.02156366296493606, 0.06875302039628253, 0),
      new Vector3(0.021732050807568876, 0.069, 0),
      new Vector3(0.021861747497288406, 0.06926931795126721, 0),
      new Vector3(0.021949855824363648, 0.06955495813208737, 0),
      new Vector3(0.021994407594362362, 0.06985053981282716, 0),
      new Vector3(0.021994407594362362, 0.07014946018717284, 0),
      new Vector3(0.021949855824363648, 0.07044504186791263, 0),
      new Vector3(0.021861747497288413, 0.0707306820487328, 0),
      new Vector3(0.021732050807568876, 0.071, 0),
      new Vector3(0.003464101615137755, 0.10264101615137752, 0),
      new Vector3(0.00330495509726398, 0.10289429638363203, 0),
      new Vector3(0.0031273259298721197, 0.10313497535881247, 0),
      new Vector3(0.0029322074873193056, 0.1033617071024612, 0),
      new Vector3(0.002720690951083678, 0.10357322363869685, 0),
      new Vector3(0.0024939592074349347, 0.10376834208124965, 0),
      new Vector3(0.002253280232254489, 0.10394597124864152, 0),
      new Vector3(0.002000000000000001, 0.10410511776651529, 0),
      new Vector3(0.0017355349564702335, 0.10424489162298722, 0),
      new Vector3(0.00146136409746558, 0.10436451114595435, 0),
      new Vector3(0.0011790206976436165, 0.1044633073745221, 0),
      new Vector3(0.0008900837358252578, 0.10454072780010483, 0),
      new Vector3(0.0005961690647046985, 0.10459633945627804, 0),
      new Vector3(0.0002989203743456967, 0.10462983134010224, 0),
      new Vector3(2.449293598294707e-19, 0.10464101615137754, 0),
    ];

    this.gizmo = new AxisDragGizmo(new Vector3(1, 0, 0), undefined, utilLayer);
    this.gizmo.updateGizmoRotationToMatchAttachedMesh = true;

    this.gizmoMesh = CreateLathe("gizmo mesh", {
      shape: this.gizmoLatheProfile,
      tessellation: 24,
    }, utilLayer.utilityLayerScene);

    this.gizmoMesh.rotationQuaternion = Quaternion.RotationAxis(
      Vector3.Forward(),
      -Math.PI / 2
    );
    this.gizmoMesh.bakeCurrentTransformIntoVertices();

    const gizmoMat = new StandardMaterial("gizmo mat", utilLayer.utilityLayerScene);
    gizmoMat.diffuseColor = Color3.White();
    gizmoMat.alpha = 0;

    this.gizmoMesh.material = gizmoMat;

    this.gizmoMesh.setParent(this.rootNode);

    this.gizmo.setCustomMesh(this.gizmoMesh);

    this.preview = CreateBox("layer preview", { size: 2.5 }, previewScene);

    const previewMat = new StandardMaterial("layer preview mat", previewScene);
    previewMat.diffuseColor = new Color3(0x2a / 255, 0x9d / 255, 0xff / 255);
    previewMat.specularColor = Color3.Black();
    previewMat.emissiveColor = Color3.Black();
    previewMat.alpha = 0;

    this.preview.material = previewMat;

    this.preview.enableEdgesRendering();
    this.preview.edgesWidth = 10;
    this.preview.edgesColor = new Color4(1, 1, 1, 0);

    this.preview.setParent(this.rootNode);

    this.gizmo.attachedMesh = this.preview;
  }


  toggle() {
    this.toggled = !this.toggled;

    gsap.to(this.preview.edgesColor, {
      a: this.toggled ? 1 : 0,
      ease: "circ.inOut",
      duration: 0.23,
      overwrite: "auto"
    });
    gsap.to(this.gizmoMesh.material, {
      alpha: this.toggled ? 1 : 0,
      ease: "circ.inOut",
      duration: 0.3,
      overwrite: "auto"
    });
    gsap.to(this.preview.material, {
      alpha: this.toggled ? 0.8 : 0,
      ease: "circ.inOut",
      duration: 0.2,
      overwrite: "auto"
    });
  }


  tweenShape(x: number, y: number, z: number) {
    gsap.to(this.preview.scaling, {
      x, y, z,
      ease: "circ.inOut",
      duration: 0.1,
      overwrite: "auto"
    });
  }


  destroy() {
    if (this.toggled) {
      this.toggle();
      window.setTimeout(() => {
        this.gizmo.dispose();
        this.gizmoMesh.dispose();
        this.preview.dispose();
      }, 300);

      return;
    }

    this.gizmo.dispose();
    this.gizmoMesh.dispose();
    this.preview.dispose();
  }
}
