/* Geometry and packed material maps exported from scripts/build-hardware.py. */
(() => {
  'use strict';
  const B = window.BM = window.BM || {};
  const base = new URL('.', document.currentScript.src);
  const url = new URL('assets/learning-models/hardware.blender.glb.gz?v=blender-rebuild-1', base);
  const parts = new Map();
  const textures = new Map();
  let loading;

  async function read() {
    const {THREE, GLTFLoader} = B.ThreeRuntime;
    const response = await fetch(url, {signal: AbortSignal.timeout(6000)});
    if (!response.ok || !response.body) return;
    const stream = response.body.pipeThrough(new DecompressionStream('gzip'));
    const contents = await new Response(stream).arrayBuffer();
    const {scene} = await new GLTFLoader().parseAsync(contents, base.href);
    scene.traverse(node => {
      if (!node.isMesh) return;
      const geometry = node.geometry.center();
      const extent = geometry.boundingBox.getSize(new THREE.Vector3());
      parts.set(node.name, {geometry, extent});
      const map = node.material.normalMap;
      if (!map) return;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.anisotropy = 4;
      map.needsUpdate = true;
      textures.set(node.material.name, map);
    });
  }

  function geometry(name, width, height, depth) {
    const part = parts.get(name);
    if (!part) return;
    const model = part.geometry.clone();
    if (name === 'Cushion' && width < Math.min(height, depth)) {
      return model.rotateZ(Math.PI / 2).scale(width / part.extent.y, height / part.extent.x, depth / part.extent.z);
    }
    if (name === 'Cushion' && depth < Math.min(width, height)) {
      return model.rotateX(Math.PI / 2).scale(width / part.extent.x, height / part.extent.z, depth / part.extent.y);
    }
    return model.scale(width / part.extent.x, height / part.extent.y, depth / part.extent.z);
  }

  function finish(materials, name, strength) {
    const map = textures.get(name);
    if (!map) return false;
    for (const material of materials) {
      material.normalMap = map;
      material.normalScale.setScalar(strength);
      material.needsUpdate = true;
    }
    return true;
  }

  B.BlenderParts = {
    load: () => {
      if (location.protocol === 'file:') return Promise.resolve();
      return loading ||= read().catch(() => {});
    },
    geometry,
    finish
  };
})();
