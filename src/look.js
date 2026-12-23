/* THE LOOK: cartoon colors with an ink line around everything. */
{
  const steps = new THREE.DataTexture(new Uint8Array([105, 175, 255, 255]), 4, 1, THREE.RedFormat); steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
  GAME.look = {
    toon: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps }), toonBoth: new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps, side: THREE.DoubleSide }),
    /* the ink line: the same shape again, a little fatter, inside out */
    ink: new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ink: { value: new THREE.Color(GAME.theme.ink) }, fogColor: { value: new THREE.Color("#fff") }, near: { value: 40 }, far: { value: 90 }, fat: { value: 1 } },
      vertexShader: `attribute vec3 out_; varying float d; uniform float fat; void main() { vec4 p = vec4(position, 1.0); vec3 n = out_;
        #ifdef USE_INSTANCING
          p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
        #endif
        vec4 v = modelViewMatrix * p; n = length(n) > 0.1 ? normalize(normalMatrix * n) : vec3(0.0); d = -v.z; v.xyz += n * fat * (0.006 + 0.0026 * min(d, 22.0)); gl_Position = projectionMatrix * v; }`.replace(/out_/g, "outward"),
      fragmentShader: `uniform vec3 ink; uniform vec3 fogColor; uniform float near; uniform float far; varying float d; void main() { gl_FragColor = vec4(mix(ink, fogColor, smoothstep(near, far, d)), 1.0);
        #include <colorspace_fragment>
        }` }),
    lights(scene) { const sky = new THREE.HemisphereLight("#ffffff", "#e0c8ff", 1.95), sun = new THREE.DirectionalLight("#fff4e0", 1.3); sun.position.set(-4, 9, 6); scene.add(sky, sun, sun.target); return sun; }
  };
}
