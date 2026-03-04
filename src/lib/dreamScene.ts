import * as THREE from "three";

export interface SceneConfig {
  moodColor: string;
  palette: string[];
}

export class DreamScene {
  private canvas: HTMLCanvasElement;
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private animId: number | null = null;
  private t = 0;

  // Frame group
  private frameGroup!: THREE.Group;
  private frameMesh!: THREE.Mesh;
  private dreamPlane!: THREE.Mesh;
  private innerGlow!: THREE.Mesh;

  // Particles
  private smokeParticles!: THREE.Points;
  private starParticles!: THREE.Points;

  // Lights
  private flickerLight!: THREE.PointLight;
  private ambientLight!: THREE.AmbientLight;
  private rimLight!: THREE.PointLight;

  // State
  private targetTiltX = 0;
  private targetTiltY = 0;
  private currentTiltX = 0;
  private currentTiltY = 0;
  private moodColor = new THREE.Color("#9d4edd");

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.build();
  }

  private build() {
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.9;

    // Scene + fog
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000008, 0.04);

    // Camera
    this.camera = new THREE.PerspectiveCamera(55, w / h, 0.1, 100);
    this.camera.position.set(0, 0, 7);

    this.buildLights();
    this.buildFrame();
    this.buildSmoke();
    this.buildStars();
    this.loop();
  }

  private buildLights() {
    this.ambientLight = new THREE.AmbientLight(0x05010f, 1.5);
    this.scene.add(this.ambientLight);

    this.flickerLight = new THREE.PointLight(0x9d4edd, 8, 20);
    this.flickerLight.position.set(0, 2, 4);
    this.scene.add(this.flickerLight);

    this.rimLight = new THREE.PointLight(0x1a0a6e, 6, 15);
    this.rimLight.position.set(-4, -1, 3);
    this.scene.add(this.rimLight);

    const topLight = new THREE.DirectionalLight(0x3a1a8e, 1.5);
    topLight.position.set(2, 5, 3);
    this.scene.add(topLight);
  }

  private buildFrame() {
    this.frameGroup = new THREE.Group();
    this.scene.add(this.frameGroup);

    // Outer ornate frame — built from thick border segments
    const frameW = 3.6, frameH = 2.8;
    const thickness = 0.18;

    const frameMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a0a2e,
      metalness: 0.9,
      roughness: 0.15,
      envMapIntensity: 1.5,
      emissive: new THREE.Color(0x2a0a4e),
      emissiveIntensity: 0.3,
    });

    // Frame bars
    const bars = [
      { w: frameW + thickness * 2, h: thickness, d: 0.12, x: 0, y:  frameH / 2 + thickness / 2 },
      { w: frameW + thickness * 2, h: thickness, d: 0.12, x: 0, y: -frameH / 2 - thickness / 2 },
      { w: thickness, h: frameH, d: 0.12, x: -frameW / 2 - thickness / 2, y: 0 },
      { w: thickness, h: frameH, d: 0.12, x:  frameW / 2 + thickness / 2, y: 0 },
    ];

    bars.forEach(({ w, h, d, x, y }) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat);
      mesh.position.set(x, y, 0);
      this.frameGroup.add(mesh);
    });

    // Corner ornaments
    const cornerMat = new THREE.MeshPhysicalMaterial({
      color: 0x2a0a5e,
      metalness: 1.0,
      roughness: 0.1,
      emissive: new THREE.Color(0x4a1a9e),
      emissiveIntensity: 0.5,
    });
    const corners = [
      [frameW / 2, frameH / 2], [-frameW / 2, frameH / 2],
      [frameW / 2, -frameH / 2], [-frameW / 2, -frameH / 2]
    ];
    corners.forEach(([cx, cy]) => {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.15, 0), cornerMat);
      gem.position.set(cx, cy, 0.1);
      gem.rotation.z = Math.PI / 4;
      this.frameGroup.add(gem);
    });

    // Dream canvas plane (where SVG renders as texture)
    const planeMat = new THREE.MeshPhysicalMaterial({
      color: 0x0a0518,
      roughness: 0.3,
      metalness: 0.1,
      transparent: true,
      opacity: 1.0,
    });
    this.dreamPlane = new THREE.Mesh(new THREE.PlaneGeometry(frameW, frameH), planeMat);
    this.dreamPlane.position.z = -0.05;
    this.frameGroup.add(this.dreamPlane);

    // Inner glow halo
    const glowMat = new THREE.MeshBasicMaterial({
      color: 0x9d4edd,
      transparent: true,
      opacity: 0.12,
      side: THREE.DoubleSide,
    });
    this.innerGlow = new THREE.Mesh(new THREE.PlaneGeometry(frameW + 0.8, frameH + 0.8), glowMat);
    this.innerGlow.position.z = -0.1;
    this.frameGroup.add(this.innerGlow);

    // Edge glow lines
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x7b2fff, transparent: true, opacity: 0.6 });
    const edgePoints = [
      new THREE.Vector3(-frameW / 2, -frameH / 2, 0.07),
      new THREE.Vector3( frameW / 2, -frameH / 2, 0.07),
      new THREE.Vector3( frameW / 2,  frameH / 2, 0.07),
      new THREE.Vector3(-frameW / 2,  frameH / 2, 0.07),
      new THREE.Vector3(-frameW / 2, -frameH / 2, 0.07),
    ];
    const edgeGeo = new THREE.BufferGeometry().setFromPoints(edgePoints);
    this.frameGroup.add(new THREE.Line(edgeGeo, edgeMat));
  }

  private buildSmoke() {
    const count = 600;
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const alphas = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 5;
      sizes[i]  = Math.random() * 60 + 20;
      alphas[i] = Math.random() * 0.15 + 0.02;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize",    new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute("aAlpha",   new THREE.BufferAttribute(alphas, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime:  { value: 0 },
        uColor: { value: new THREE.Color(0x2a0a5e) },
      },
      vertexShader: `
        attribute float aSize;
        attribute float aAlpha;
        varying float vAlpha;
        uniform float uTime;
        void main() {
          vAlpha = aAlpha;
          vec3 p = position;
          p.x += sin(uTime * 0.1 + position.z) * 0.3;
          p.y += cos(uTime * 0.07 + position.x * 0.5) * 0.2 + uTime * 0.02;
          // wrap vertically
          p.y = mod(p.y + 7.0, 14.0) - 7.0;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = aSize * (300.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        varying float vAlpha;
        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d) * vAlpha;
          gl_FragColor = vec4(uColor, a);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.smokeParticles = new THREE.Points(geo, mat);
    this.scene.add(this.smokeParticles);
  }

  private buildStars() {
    const count = 400;
    const pos = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 15 - 5;
      sizes[i] = Math.random() * 2.5 + 0.5;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize",    new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `
        attribute float aSize;
        uniform float uTime;
        varying float vBright;
        void main() {
          vBright = 0.4 + 0.6 * sin(uTime * 2.0 + position.x * 3.7 + position.y * 2.1);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (200.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying float vBright;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float a = smoothstep(0.5, 0.0, d) * vBright;
          gl_FragColor = vec4(0.85, 0.75, 1.0, a * 0.7);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.starParticles = new THREE.Points(geo, mat);
    this.scene.add(this.starParticles);
  }

  setDreamTexture(svgString: string) {
    const blob = new Blob([svgString], { type: "image/svg+xml" });
    const url  = URL.createObjectURL(blob);
    const img  = new Image();
    img.onload = () => {
      const tex = new THREE.Texture(img);
      tex.needsUpdate = true;
      (this.dreamPlane.material as THREE.MeshPhysicalMaterial).map = tex;
      (this.dreamPlane.material as THREE.MeshPhysicalMaterial).color.set(0xffffff);
      (this.dreamPlane.material as THREE.MeshPhysicalMaterial).needsUpdate = true;
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  setMoodColor(hex: string) {
    this.moodColor = new THREE.Color(hex);
  }

  setTilt(normX: number, normY: number) {
    this.targetTiltY =  normX * 0.35;
    this.targetTiltX = -normY * 0.25;
  }

  resetTilt() {
    this.targetTiltX = 0;
    this.targetTiltY = 0;
  }

  private loop() {
    this.animId = requestAnimationFrame(() => this.loop());
    this.t += 0.012;

    // Smooth tilt
    this.currentTiltX += (this.targetTiltX - this.currentTiltX) * 0.06;
    this.currentTiltY += (this.targetTiltY - this.currentTiltY) * 0.06;

    // Frame group: breathing + tilt
    const breathY = Math.sin(this.t * 0.7) * 0.04;
    const breathS = 1 + Math.sin(this.t * 0.6) * 0.008;
    this.frameGroup.position.y  = breathY;
    this.frameGroup.scale.setScalar(breathS);
    this.frameGroup.rotation.x  = this.currentTiltX;
    this.frameGroup.rotation.y  = this.currentTiltY;

    // Inner glow pulse
    const glowPulse = 0.08 + Math.sin(this.t * 1.2) * 0.04;
    (this.innerGlow.material as THREE.MeshBasicMaterial).opacity = glowPulse;
    (this.innerGlow.material as THREE.MeshBasicMaterial).color.lerp(this.moodColor, 0.02);

    // Flicker light
    const flicker = 6 + Math.sin(this.t * 7.3) * 1.5 + Math.sin(this.t * 13.1) * 0.8;
    this.flickerLight.intensity = flicker;
    this.flickerLight.color.lerp(this.moodColor, 0.03);

    // Smoke
    const smokeMat = this.smokeParticles.material as THREE.ShaderMaterial;
    smokeMat.uniforms.uTime.value = this.t;
    smokeMat.uniforms.uColor.value.lerp(this.moodColor, 0.005);

    // Stars
    (this.starParticles.material as THREE.ShaderMaterial).uniforms.uTime.value = this.t;

    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  destroy() {
    if (this.animId) cancelAnimationFrame(this.animId);
    this.renderer.dispose();
  }
}
