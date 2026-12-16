//   newLayer(layer: LayerData) {
//     const meshId = layer.id ?? randInt53();
//     if (meshId !== layer.id) layer.id = meshId;

//     //0-base indexing
//     layer._sequence_index = this.metadata.layerCount;

//     const layerMesh = CreateSphere(
//       `0_${meshId}`,
//       {
//         diameter: 2,
//         segments: 7,
//       },
//       this.scene
//     );
//     layerMesh.material = this.NeuronMaterial;

//     const sx = layer.pos[0]! - ((layer.shape[0]! - 1) * NEURON_SPACING) / 2;
//     const sy = layer.pos[1]! - ((layer.shape[1]! - 1) * NEURON_SPACING) / 2;
//     const sz = layer.pos[2]! - ((layer.shape[2]! - 1) * NEURON_SPACING) / 2;

//     const thinInstanceMatrix = new Float32Array(
//       layer.shape[0]! * layer.shape[1]! * layer.shape[2]! * 16
//     );

//     let offset = 0;

//     for (let i = 0; i < layer.shape[0]!; i++) {
//       const forward = sx + i * NEURON_SPACING;
//       for (let j = 0; j < layer.shape[1]!; j++) {
//         const vertical = sy + j * NEURON_SPACING;
//         for (let k = 0; k < layer.shape[2]!; k++) {
//           const horizontal = sz + k * NEURON_SPACING;

//           //babylonjs uses column major notation
//           thinInstanceMatrix[offset] = 1;
//           thinInstanceMatrix[offset + 5] = 1;
//           thinInstanceMatrix[offset + 10] = 1;
//           thinInstanceMatrix[offset + 12] = forward;
//           thinInstanceMatrix[offset + 13] = vertical;
//           thinInstanceMatrix[offset + 14] = horizontal;
//           thinInstanceMatrix[offset + 15] = 1;

//           offset += 16;
//         }
//       }
//     }

//     layerMesh.thinInstanceSetBuffer("matrix", thinInstanceMatrix, 16, true);

//     layerMesh.parent = this.networkRoot;
//     //@ts-ignore
//     layerMesh.annMeta = layer;
//     this.layerMemory.set(layer, layerMesh);
//     this.metadata.layerCount++;

//     return layerMesh;
//   }

//   newConnection(connection: ConnectionData) {
//     if (connection.type == ConnectionType.Dense) {
//       this.newDenseConnection(connection);
//     } else if (
//       connection.type == ConnectionType.ResidualPad ||
//       connection.type == ConnectionType.ResidualTransform
//     ) {
//       this.connectionMemory.set(connection, undefined);
//       this.metadata.connectionCount.residual++;
//     }
//   }

//   newDenseConnection(connection: ConnectionData) {
//     let base_fts: Float32Array[] = [];
//     let detail_fts: Float32Array[] = [];
//     let high_detail_fts: Float32Array[] = [];
//     let max_detail_fts: Float32Array[] = [];

//     const lA = this.layerMemory.get(connection.input)!;
//     const lB = this.layerMemory.get(connection.output)!;

//     //lxnC = layer x neuron count
//     const lAnC = connection.input.shape[0]! * connection.input.shape[1]! * connection.input.shape[2]!;
//     const lBnC = connection.output.shape[0]! * connection.output.shape[1]! * connection.output.shape[2]!;

//     const lAneurons = lA._thinInstanceDataStorage.matrixData!;
//     const lBneurons = lB._thinInstanceDataStorage.matrixData!;

//     //PROBLEM:
//     //CANNOT WORK WITH ODD NUMBER OF lAnC. ALSO
//     //LAST lBnC neurons SKIPPED with ODD shape_x * shape_y * shape_z
//     for (let start = 0; start < lAnC; start += 2) {
//       const currStart = start * 16;
//       for (let end = 0; end < lBnC; end++) {
//         const currEndOff = end * 16;

//         const input1 = [lAneurons[currStart + 12]!, lAneurons[currStart + 13]!, lAneurons[currStart + 14]!];
//         const input2 = [lAneurons[currStart + 28]!, lAneurons[currStart + 29]!, lAneurons[currStart + 30]!];
//         const output = [lBneurons[currEndOff + 12]!, lBneurons[currEndOff + 13]!, lBneurons[currEndOff + 14]!];

//         const dist_i1_lACenter = (input1[0]! - connection.input.pos[0]!) ** 2 + (input1[1]! - connection.input.pos[1]!) ** 2 + (input1[2]! - connection.input.pos[2]!) ** 2;
//         const dist_i1_lBCenter = (input1[0]! - connection.input.pos[0]!) ** 2 + (input1[1]! - connection.input.pos[1]!) ** 2 + (input1[2]! - connection.input.pos[2]!) ** 2;

//         const dist_diff = Math.sqrt(dist_i1_lACenter) - Math.sqrt(dist_i1_lBCenter);

//         console.log(Math.sqrt(dist_i1_lACenter), Math.sqrt(dist_i1_lBCenter), dist_diff);

//         base_fts.push(
//           new Float32Array([
//             input1[0]!, input1[1]!, input1[2]!,
//             output[0]!, output[1]!, output[2]!,
//             input2[0]!, input2[1]!, input2[2]!,
//           ])
//         );
//       }
//     }

//     const metadata = {
//       input: connection.input,
//       output: connection.output,
//     };

//     const meshId = connection.id ?? randInt53();
//     if (meshId != connection.id) connection.id = meshId;

//     let meshes: GreasedLineMesh[] = [];

//     const materialOptions = {
//       materialType: GreasedLineMeshMaterialType.MATERIAL_TYPE_SIMPLE,
//       width: 0.02,
//     };

//     const baseMesh = CreateGreasedLine(`4_${meshId}_B`, {
//       points: base_fts,
//     }, materialOptions, this.scene);

//     baseMesh.parent = this.networkRoot;

//     //@ts-ignore
//     baseMesh.annMeta = metadata;

//     meshes.push(baseMesh as GreasedLineMesh);

//     if (detail_fts.length > 0) {
//       const detailMesh = CreateGreasedLine(`4_${meshId}_D`, {
//         points: detail_fts,
//       }, materialOptions, this.scene);

//       detailMesh.parent = this.networkRoot;

//       //@ts-ignore
//       detailMesh.annMeta = metadata;

//       detailMesh.setEnabled(false);

//       meshes.push(detailMesh as GreasedLineMesh);
//     }

//     if (high_detail_fts.length > 0) {
//       const highDetailMesh = CreateGreasedLine(`4_${meshId}_H`, {
//         points: high_detail_fts,
//       }, materialOptions, this.scene);

//       highDetailMesh.parent = this.networkRoot;

//       //@ts-ignore
//       highDetailMesh.annMeta = metadata;

//       highDetailMesh.setEnabled(false);

//       meshes.push(highDetailMesh as GreasedLineMesh);
//     }

//     if (max_detail_fts.length > 0) {
//       const maxDetailMesh = CreateGreasedLine(`4_${meshId}_X`, {
//         points: max_detail_fts,
//       }, materialOptions, this.scene);

//       maxDetailMesh.parent = this.networkRoot;

//       //@ts-ignore
//       maxDetailMesh.annMeta = metadata;

//       maxDetailMesh.setEnabled(false);

//       meshes.push(maxDetailMesh as GreasedLineMesh);
//     }

//     //DEBUG
//     console.log(
//       `--------------------------
//       Connection ${meshId}

//       base.fts.length: ${base_fts.length}
//       detail.fts.length: ${detail_fts.length}
//       high.fts.length: ${high_detail_fts.length}
//       max.fts.length: ${max_detail_fts.length}
//       --------------------------`
//     );

//     this.connectionMemory.set(connection, meshes);
//     this.metadata.connectionCount.dense++;
//   }