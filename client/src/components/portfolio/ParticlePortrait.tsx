import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { portfolioBase } from "@/lib/portfolioBase";
import { experiences, projects } from "@/data/portfolio";
import { animateProjectParticles, makeProjectParticleScene, type ProjectParticleScene } from "./projectParticleMotion";
import { animateContactParticles, animateInterestParticles, makeSoccerParticles } from "./interestParticleMotion";
import { animateMusicParticles, makeMusicParticles, musicMotionPulse } from "./musicParticleMotion";
import { musicAudioSignal } from "./musicAudioSignal";
import { animateSkillParticles } from "./skillParticleMotion";
import { loadFavoriteParticleFrame, type FavoriteParticleFrame } from "./favoriteParticleFrame";

const chapters = ["about", "skills", "projects", "experience", "personality", "contact"] as const;
type Chapter = typeof chapters[number];
function random(index: number) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

// The paths are sampled into points, so every symbol shares the portrait's
// particle geometry and can morph in either scroll direction.
const particleArt = {
  about: "M35 82 Q98 62 160 92 Q222 62 285 82 V175 Q222 155 160 185 Q98 155 35 175 Z M160 92 V185 M50 94 Q100 80 145 100 M175 100 Q220 80 270 94 M96 112 L81 127 L96 142 M124 112 L139 127 L124 142 M199 110 L187 143 M221 111 H249 M221 127 H249 M221 143 H240 M108 45 L160 20 L212 45 L160 70 Z M126 54 V69 Q160 89 194 69 V54 M212 45 V72",
  collaboration: "M160 27 A24 24 0 1 1 159.9 27 M112 102 Q112 76 140 76 H180 Q208 76 208 102 V111 H112 Z M71 83 A19 19 0 1 1 70.9 83 M249 83 A19 19 0 1 1 248.9 83 M34 157 Q34 130 58 130 H84 Q108 130 108 157 V167 H34 Z M212 157 Q212 130 236 130 H262 Q286 130 286 157 V167 H212 Z M96 94 Q114 59 136 54 M184 54 Q212 60 224 94 M106 155 Q160 195 214 155 M151 173 L160 187 L169 173 M22 39 H49 M35 26 V52 M271 39 H298 M285 26 V52",
  game: "M42 57 H137 Q150 57 150 70 V116 Q150 129 137 129 H89 L65 150 V129 H42 Q29 129 29 116 V70 Q29 57 42 57 Z M183 88 H278 Q291 88 291 101 V147 Q291 160 278 160 H255 V181 L231 160 H183 Q170 160 170 147 V101 Q170 88 183 88 Z M60 89 H120 M60 106 H101 M201 120 H261 M201 137 H242 M150 99 L170 109",
  ai: "M54 35 H103 M54 35 V75 M266 35 H217 M266 35 V75 M54 185 H103 M54 185 V145 M266 185 H217 M266 185 V145 M76 110 Q160 37 244 110 Q160 183 76 110 Z M160 82 A28 28 0 1 1 159.9 82 M160 100 A10 10 0 1 1 159.9 100 M48 110 H72 M248 110 H272",
  analytics: "M50 31 H270 Q292 31 292 55 V165 Q292 189 270 189 H50 Q28 189 28 165 V55 Q28 31 50 31 Z M160 31 V189 M160 87 A23 23 0 1 1 159.9 87 M79 71 A16 16 0 1 1 78.9 71 M79 133 A16 16 0 1 1 78.9 133 M241 71 A16 16 0 1 1 240.9 71 M241 133 A16 16 0 1 1 240.9 133 M28 88 H53 V132 H28 M292 88 H267 V132 H292 M95 148 Q157 60 267 110 M256 99 L267 110 L252 119",
  pipeline: "M47 58 A28 12 0 1 1 103 58 A28 12 0 1 1 47 58 M47 58 V100 A28 12 0 0 0 103 100 V58 M47 79 A28 12 0 0 0 103 79 M47 128 A28 12 0 1 1 103 128 A28 12 0 1 1 47 128 M47 128 V170 A28 12 0 0 0 103 170 V128 M47 149 A28 12 0 0 0 103 149 M108 83 H143 L183 110 M108 153 H143 L183 110 M183 110 H212 M228 73 A35 15 0 1 1 298 73 A35 15 0 1 1 228 73 M228 73 V153 A35 15 0 0 0 298 153 V73 M228 100 A35 15 0 0 0 298 100 M228 126 A35 15 0 0 0 298 126",
  robot: "M108 58 H212 Q229 58 229 75 V119 Q229 136 212 136 H108 Q91 136 91 119 V75 Q91 58 108 58 Z M160 58 V32 M160 32 A8 8 0 1 1 159.9 32 M123 91 A10 10 0 1 1 122.9 91 M197 91 A10 10 0 1 1 196.9 91 M143 118 H177 M77 155 H243 Q255 155 255 167 V180 H65 V167 Q65 155 77 155 Z M96 184 A13 13 0 1 1 95.9 184 M224 184 A13 13 0 1 1 223.9 184 M61 65 Q39 98 61 130 M259 65 Q281 98 259 130 M44 48 Q12 98 44 147 M276 48 Q308 98 276 147",
  code: "M48 45 H272 Q286 45 286 59 V161 Q286 175 272 175 H48 Q34 175 34 161 V59 Q34 45 48 45 Z M34 74 H286 M52 59 H57 M64 59 H69 M76 59 H81 M111 98 L85 124 L111 150 M209 98 L235 124 L209 150 M183 93 L139 153",
  neural: "M160 33 A13 13 0 1 1 159.9 33 M91 76 A13 13 0 1 1 90.9 76 M229 76 A13 13 0 1 1 228.9 76 M160 110 A15 15 0 1 1 159.9 110 M66 155 A13 13 0 1 1 65.9 155 M254 155 A13 13 0 1 1 253.9 155 M160 184 A13 13 0 1 1 159.9 184 M150 43 L101 66 M170 43 L219 66 M103 82 L146 103 M217 82 L174 103 M84 88 L73 143 M236 88 L247 143 M147 117 L78 148 M173 117 L242 148 M77 162 L148 180 M243 162 L172 180 M160 125 V171",
  film: "M59 76 H261 V185 H59 Z M59 76 L50 47 L250 18 L259 47 Z M67 45 L91 71 M115 38 L139 64 M163 31 L187 57 M211 24 L235 50 M59 97 H261 M140 115 L140 163 L186 139 Z",
  soccer: "M160 20 A90 90 0 1 1 159.9 20 M160 76 L193 100 L181 139 H139 L127 100 Z M160 76 V20 M193 100 L245 75 M181 139 L214 181 M139 139 L106 181 M127 100 L75 75 M160 20 L189 47 L245 75 M245 75 L236 133 L214 181 M214 181 L160 191 L106 181 M106 181 L84 133 L75 75 M75 75 L131 47 L160 20",
  tv: "M50 53 H270 Q285 53 285 68 V167 Q285 182 270 182 H50 Q35 182 35 167 V68 Q35 53 50 53 Z M160 53 L124 19 M160 53 L196 19 M70 72 H230 V163 H70 Z M253 88 A9 9 0 1 1 252.9 88 M253 121 A9 9 0 1 1 252.9 121 M135 96 L135 139 L176 117 Z M92 182 L82 196 M228 182 L238 196",
  anime: "M79 99 Q54 62 84 32 L110 47 L131 15 L160 40 L188 15 L209 48 L242 30 Q266 71 238 99 M92 94 Q75 136 111 168 L160 196 L209 167 Q245 134 228 94 M99 108 Q123 89 148 111 Q123 137 99 108 Z M172 111 Q197 89 221 108 Q197 137 172 111 Z M122 112 A8 8 0 1 1 121.9 112 M197 112 A8 8 0 1 1 196.9 112 M158 116 L148 143 L163 145 M143 160 Q160 170 179 160 M16 58 L69 83 M13 111 L61 111 M16 174 L75 146 M304 58 L251 83 M307 111 L259 111 M304 174 L245 146",
  chart: "M38 30 V188 H289 M50 155 H281 M50 116 H281 M50 77 H281 M68 165 L111 131 L149 145 L192 87 L231 108 L277 42 M264 42 H277 V55 M68 165 A5 5 0 1 1 67.9 165 M111 131 A5 5 0 1 1 110.9 131 M149 145 A5 5 0 1 1 148.9 145 M192 87 A5 5 0 1 1 191.9 87 M231 108 A5 5 0 1 1 230.9 108",
  branch: "M59 33 V177 M59 70 Q59 102 105 102 H201 Q245 102 245 53 M59 140 Q59 171 105 171 H201 Q245 171 245 177 M59 33 A11 11 0 1 1 58.9 33 M59 177 A11 11 0 1 1 58.9 177 M151 102 A11 11 0 1 1 150.9 102 M245 53 A11 11 0 1 1 244.9 53 M245 177 A11 11 0 1 1 244.9 177",
  calendar: "M69 40 H251 Q269 40 269 58 V180 H51 V58 Q51 40 69 40 Z M51 81 H269 M95 25 V58 M225 25 V58 M82 105 H110 M145 105 H173 M208 105 H236 M82 138 H110 M145 138 H173 M208 138 H236 M82 162 H110 M145 162 H173 M208 162 H236 M196 132 L207 143 L232 118",
  cup: "M92 72 H210 L195 180 H107 Z M82 72 H220 M97 94 H205 M210 91 H226 Q256 91 256 119 Q256 146 202 146 M131 47 Q113 30 132 17 M161 47 Q143 30 162 17 M191 47 Q173 30 192 17 M81 193 H225",
  research: "M62 27 H220 V156 H62 Z M86 53 H196 M86 77 H175 M86 101 H152 M86 125 H137 M209 111 A36 36 0 1 1 208.9 111 M235 137 L278 180 M188 113 L201 126 L222 100",
  package: "M160 28 L259 79 L160 130 L61 79 Z M61 79 V151 L160 202 L259 151 V79 M160 130 V202 M111 53 L210 104 V140 L188 151 V114 M81 109 L125 132 M81 124 L110 139",
  timeline: "M64 30 V190 M64 47 A10 10 0 1 1 63.9 47 M64 88 A10 10 0 1 1 63.9 88 M64 129 A10 10 0 1 1 63.9 129 M64 170 A10 10 0 1 1 63.9 170 M78 57 H249 M78 98 H219 M78 139 H265 M78 180 H189",
  contact: "M49 54 H271 Q285 54 285 68 V152 Q285 166 271 166 H49 Q35 166 35 152 V68 Q35 54 49 54 Z M38 60 L160 126 L282 60 M38 160 L117 104 M282 160 L203 104 M143 77 A17 17 0 0 1 177 77",
} as const;

type ParticleArt = keyof typeof particleArt;

const chapterArt: Record<Chapter, ParticleArt> = {
  about: "about", projects: "code", experience: "timeline", skills: "code", personality: "soccer", contact: "contact",
};
const interestArt: Record<string, ParticleArt> = {
  soccer: "soccer", movies: "film", tv: "tv", anime: "anime",
};

function makeSymbolShape(art: ParticleArt, count: number) {
  const mask = document.createElement("canvas");
  mask.width = 320;
  mask.height = 220;
  const context = mask.getContext("2d");
  const shape = new Float32Array(count * 3);
  if (!context) return shape;
  context.strokeStyle = "white";
  context.lineWidth = 3.4;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.stroke(new Path2D(particleArt[art]));
  const pixels = context.getImageData(0, 0, mask.width, mask.height).data;
  const samples: number[] = [];
  for (let index = 0; index < mask.width * mask.height; index++) {
    if (pixels[index * 4 + 3] > 95) samples.push(index);
  }
  for (let index = 0; index < count; index++) {
    const pixel = samples[Math.floor(random(index + 911) * samples.length)] ?? 0;
    const offset = index * 3;
    shape[offset] = (pixel % mask.width - mask.width / 2) / 72;
    shape[offset + 1] = (mask.height / 2 - Math.floor(pixel / mask.width)) / 72;
    shape[offset + 2] = (random(index + 912) - .5) * .24;
  }
  return shape;
}

export default function ParticlePortrait({ chapter, theme, activeProject }: { chapter: string; theme: "light" | "dark"; activeProject: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const current = useRef({ chapter, theme, activeProject });
  useEffect(() => { current.current = { chapter, theme, activeProject }; }, [chapter, theme, activeProject]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: element, alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      element.dataset.unavailable = "true";
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100);
    const geometry = new THREE.BufferGeometry();
    const material = new THREE.PointsMaterial({ size: .058, vertexColors: true, transparent: true, opacity: 1, sizeAttenuation: true });
    material.onBeforeCompile = shader => {
      shader.vertexShader = "attribute float tileSize;\nattribute float pointOpacity;\nvarying float particleAlpha;\n" + shader.vertexShader.replace(
        "gl_PointSize = size;",
        "gl_PointSize = size * tileSize; particleAlpha = pointOpacity;"
      );
      shader.fragmentShader = "varying float particleAlpha;\n" + shader.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.a *= particleAlpha;");
    };
    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    scene.add(points);
    const signalCount = 180;
    const signalGeometry = new THREE.BufferGeometry();
    const signalPositions = new Float32Array(signalCount * 3);
    signalGeometry.setAttribute("position", new THREE.BufferAttribute(signalPositions, 3).setUsage(THREE.DynamicDrawUsage));
    const signalMaterial = new THREE.PointsMaterial({ color: "#b4cfec", size: .027, transparent: true, opacity: 0, depthWrite: false });
    const skillSignal = new THREE.Points(signalGeometry, signalMaterial);
    skillSignal.frustumCulled = false;
    scene.add(skillSignal);
    const atmosphereGeometry = new THREE.BufferGeometry();
    const atmospherePositions = new Float32Array(900 * 3);
    for (let i = 0; i < atmospherePositions.length; i += 3) {
      atmospherePositions[i] = (random(i + 101) - .5) * 24;
      atmospherePositions[i + 1] = (random(i + 102) - .5) * 15;
      atmospherePositions[i + 2] = (random(i + 103) - .5) * 9 - 2;
    }
    atmosphereGeometry.setAttribute("position", new THREE.BufferAttribute(atmospherePositions, 3));
    const atmosphereMaterial = new THREE.PointsMaterial({
      color: "#9baec5", size: .018, transparent: true, opacity: 0, depthWrite: false,
    });
    const atmosphere = new THREE.Points(atmosphereGeometry, atmosphereMaterial);
    scene.add(atmosphere);
    const picture = new Image();
    const colorPicture = new Image();
    let portrait = new Float32Array();
    let positions = new Float32Array();
    let animatedProject = new Float32Array();
    let animatedInterest = new Float32Array();
    let animatedSkill = new Float32Array();
    let animatedAbout = new Float32Array();
    let animatedContact = new Float32Array();
    let contactPulse = 0;
    let lastChatPulse = "";
    let baseColors = new Float32Array();
    let baseSizes = new Float32Array();
    let displayColors = new Float32Array();
    let displaySizes = new Float32Array();
    let favoriteWeight = 0;
    let favoriteBurst = 0;
    let previousFavorite = "";
    let displayedFavorite: FavoriteParticleFrame | undefined;
    const favoriteFrames = new Map<string, FavoriteParticleFrame>();
    const requestedFrames = new Set<string>();
    const photoTint = new THREE.Color("#ffffff");

    let sphere = new Float32Array();
    let sphereGroups = new Uint8Array();
    let sphereHighlights = new Float32Array();
    let sphereDispersion = new Float32Array();
    const careerCenters = experiences.map((_, index) => {
      const angle = (index + .5) / experiences.length * Math.PI * 2;
      const y = index % 2 === 0 ? .48 : -.48;
      const ring = Math.sqrt(1 - y * y);
      return new THREE.Vector3(Math.cos(angle) * ring, y, Math.sin(angle) * ring).multiplyScalar(1.88);
    });
    let careerFormation = new Float32Array();
    let pointOpacities = new Float32Array();
    let careerWeight = 0;
    let sphereOpening = 0;
    let playingProjectId = "";
    let projectSeconds = 0;
    let projectColorWeight = 0;
    let musicColorWeight = 0;
    let musicAccent = [.50, .78, 1];
    let paintedProject: ProjectParticleScene | undefined;
    let projectAccent = [.4, .74, 1];
    let tunnel = new Float32Array();
    let restingCameraZ = 7.9;
    let backgroundScale = 1;
    let flight = 0;
    let targets: Partial<Record<Chapter, Float32Array>> = {};
    const projectTargets = new Map<string, ProjectParticleScene>();
    const interestTargets = new Map<string, Float32Array>();
    const artTargets = new Map<ParticleArt, Float32Array>();
    let disposed = false;
    let frame = 0;
    let mouseX = 0;
    let mouseY = 0;
    let elapsed = 0;
    let previousScroll = Math.max(0, scrollY);
    let scrollMotion = 0;
    let scrollPhase = previousScroll * .006;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const entrance = { spread: 1 };
    let entranceTween: gsap.core.Tween | undefined;
    const resize = () => {
      const bounds = element.getBoundingClientRect();
      renderer.setPixelRatio(Math.min(devicePixelRatio, bounds.width < 760 ? 1.25 : 1.5));
      renderer.setSize(bounds.width, bounds.height, false);
      camera.aspect = bounds.width / Math.max(1, bounds.height);
      restingCameraZ = Math.max(7.9, 4.85 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
      camera.position.z = restingCameraZ;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const visibleHeight = 2 * restingCameraZ * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const visibleWidth = visibleHeight * camera.aspect;
      backgroundScale = THREE.MathUtils.clamp(visibleWidth / 7.5, .88, 1.45);

    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();

    const buildPortrait = () => {
      if (disposed) return;
      const sample = document.createElement("canvas");
      sample.width = innerWidth < 760 ? 176 : 192;
      sample.height = Math.round(sample.width * picture.height / picture.width);
      const context = sample.getContext("2d");
      if (!context) { element.dataset.unavailable = "true"; return; }
      context.drawImage(picture, 0, 0, sample.width, sample.height);
      const pixels = context.getImageData(0, 0, sample.width, sample.height).data;
      // Use the same original color photograph and alignment as the existing SVG.
      const colorSample = document.createElement("canvas");
      colorSample.width = sample.width;
      colorSample.height = sample.height;
      const colorContext = colorSample.getContext("2d");
      if (colorContext && colorPicture.naturalWidth) {
        colorContext.drawImage(colorPicture, sample.width * 197 / 1122, -sample.height * 53 / 1402,
          sample.width * 765 / 1122, sample.height * 1359 / 1402);
      }
      const photo = colorContext?.getImageData(0, 0, sample.width, sample.height).data ?? pixels;
      const origin: number[] = [];
      const scattered: number[] = [];
      const colors: number[] = [];
      const sizes: number[] = [];
      const color = new THREE.Color();
      const mosaic = new THREE.Color();
      const hues = [.61, .54, .72, .35, .12, .86, .03];
      const luminanceAt = (index: number) => {
        const offset = index * 4;
        return (pixels[offset] * .299 + pixels[offset + 1] * .587 + pixels[offset + 2] * .114) / 255;
      };
      for (let y = 0; y < sample.height; y++) {
        for (let x = 0; x < sample.width; x++) {
          const index = y * sample.width + x;
          const offset = index * 4;
          if (pixels[offset + 3] < 85) continue;
          const faceWeight = (1 - THREE.MathUtils.smoothstep(y / sample.height, .49, .70))
            * THREE.MathUtils.smoothstep(x / sample.width, .12, .24)
            * (1 - THREE.MathUtils.smoothstep(x / sample.width, .76, .88));
          if (random(index) < .26 * (1 - faceWeight)) continue;
          const luminance = luminanceAt(index);
          const nearby = (
            luminanceAt(y * sample.width + Math.max(0, x - 2)) +
            luminanceAt(y * sample.width + Math.min(sample.width - 1, x + 2)) +
            luminanceAt(Math.max(0, y - 2) * sample.width + x) +
            luminanceAt(Math.min(sample.height - 1, y + 2) * sample.width + x)
          ) / 4;
          const detail = THREE.MathUtils.clamp(luminance + (luminance - nearby) * .9, 0, 1);
          if (random(index + 8) > THREE.MathUtils.lerp(.64, .94, faceWeight) + detail * .30) continue;
          origin.push((x / sample.width - .5) * 4.5, (.5 - y / sample.height) * 5.8, (detail - .4) * .17 + (random(index + 2) - .5) * .045);
          const angle = random(index + 4) * Math.PI * 2;
          const radius = Math.sqrt(random(index + 6)) * 6.8;
          scattered.push(Math.cos(angle) * radius, Math.sin(angle) * radius * .65, (random(index + 5) - .5) * 8);
          // Sample the portrait on a regular grid. The light side has luminous,
          // richly colored mosaic tiles and the shadow side stays mostly silver.
          const colorWeight = THREE.MathUtils.smoothstep(x / sample.width, .46, .56);
          const tone = THREE.MathUtils.clamp(Math.pow(detail, .65) * 1.48 - .03, .075, 1);
          const photoLuminance = (photo[offset] * .299 + photo[offset + 1] * .587 + photo[offset + 2] * .114) / 255;
          const chroma = .6 * colorWeight * (photo[offset + 3] / 255);
          const silver = tone * (.85 + colorWeight * .15);
          color.setRGB(
            THREE.MathUtils.clamp(silver * .96 + (photo[offset] / 255 - photoLuminance) * chroma, 0, 1),
            THREE.MathUtils.clamp(silver * .99 + (photo[offset + 1] / 255 - photoLuminance) * chroma, 0, 1),
            THREE.MathUtils.clamp(silver * 1.04 + (photo[offset + 2] / 255 - photoLuminance) * chroma, 0, 1),
            THREE.SRGBColorSpace
          );
          const sparkle = random(index + 18);
          if (sparkle < .35 + colorWeight * .27) {
            const hue = hues[Math.floor(random(index + 19) * hues.length)];
            mosaic.setHSL(hue, .78, THREE.MathUtils.clamp(tone * .55 + .32, .25, .87), THREE.SRGBColorSpace);
            color.lerp(mosaic, colorWeight * .92 + (1 - colorWeight) * .10);
          }
          sizes.push(.25 + Math.pow(detail, .50) * .92 + colorWeight * .24);
          colors.push(color.r, color.g, color.b);
        }
      }
      portrait = new Float32Array(origin);
      positions = new Float32Array(motion.matches ? origin : scattered);
      const count = positions.length / 3;
      for (const art of Object.keys(particleArt) as ParticleArt[]) {
        artTargets.set(art, makeSymbolShape(art, count));
      }
      targets = Object.fromEntries(chapters.map(name => [name, artTargets.get(chapterArt[name])]));
      animatedProject = new Float32Array(positions.length);
      animatedInterest = new Float32Array(positions.length);
      animatedSkill = new Float32Array(positions.length);
      animatedAbout = new Float32Array(positions.length);
      animatedContact = new Float32Array(positions.length);
      sphere = new Float32Array(positions.length);
      careerFormation = new Float32Array(positions.length);
      sphereGroups = new Uint8Array(count);
      sphereHighlights = new Float32Array(count);
      sphereDispersion = new Float32Array(count);
      // Equal-area samples give the globe a consistent density as it rotates.
      for (let index = 0; index < count; index++) {
        const height = 1 - 2 * (index + .5) / count;
        const angle = index * Math.PI * (3 - Math.sqrt(5));
        const ring = Math.sqrt(1 - height * height);
        const radius = 1.76 + random(index + 882) * .15;
        sphere[index * 3] = ring * Math.cos(angle) * radius;
        sphere[index * 3 + 1] = height * radius;
        sphere[index * 3 + 2] = ring * Math.sin(angle) * radius;
        let nearest = 0;
        let nearestDistance = Infinity;
        for (let group = 0; group < careerCenters.length; group++) {
          const center = careerCenters[group];
          const distance = (center.x - sphere[index * 3]) ** 2 + (center.y - sphere[index * 3 + 1]) ** 2 + (center.z - sphere[index * 3 + 2]) ** 2;
          if (distance < nearestDistance) {
            nearestDistance = distance;
            nearest = group;
          }
        }
        sphereGroups[index] = nearest;
        sphereHighlights[index] = Math.exp(-nearestDistance * 3.2);
        sphereDispersion[index] = random(index * 3 + 742) * .85;
      }
      const linkedChapter = location.hash.slice(1) as Chapter;
      const initialShape = targets[linkedChapter];
      if (initialShape && !motion.matches) positions.set(initialShape);
      for (const project of projects) projectTargets.set(project.id, makeProjectParticleScene(project.kind, count));
      for (const [interest, art] of Object.entries(interestArt)) interestTargets.set(interest, interest === "soccer" ? makeSoccerParticles(count) : artTargets.get(art) ?? portrait);
      interestTargets.set("music", makeMusicParticles(count));
      tunnel = new Float32Array(positions.length);
      for (let i = 0; i < tunnel.length; i += 3) {
        const angle = random(i + 301) * Math.PI * 2;
        const radius = .6 + Math.sqrt(random(i + 302)) * 5.8;
        tunnel[i] = Math.cos(angle) * radius;
        tunnel[i + 1] = Math.sin(angle) * radius;
        tunnel[i + 2] = random(i + 303) * 11 - 7;
      }
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
      baseColors = new Float32Array(colors);
      baseSizes = new Float32Array(sizes);
      displayColors = baseColors.slice();
      displaySizes = baseSizes.slice();
      geometry.setAttribute("color", new THREE.BufferAttribute(displayColors, 3).setUsage(THREE.DynamicDrawUsage));
      geometry.setAttribute("tileSize", new THREE.BufferAttribute(displaySizes, 1).setUsage(THREE.DynamicDrawUsage));
      pointOpacities = new Float32Array(count).fill(1);
      geometry.setAttribute("pointOpacity", new THREE.BufferAttribute(pointOpacities, 1).setUsage(THREE.DynamicDrawUsage));
      if (positions.length) {
        delete element.dataset.unavailable;
      } else {
        element.dataset.unavailable = "true";
      }
      if (motion.matches) entrance.spread = 0;
      else entranceTween = gsap.to(entrance, { spread: 0, duration: 1.65, ease: "power3.inOut" });
    };
    picture.src = portfolioBase + "sanjey-portrait-color.svg";
    colorPicture.src = portfolioBase + "sanjey-portrait.png";
    void Promise.allSettled([picture.decode(), colorPicture.decode()]).then(() => {
      if (picture.naturalWidth) buildPortrait();
      else element.dataset.unavailable = "true";
    });

    const handleContextLoss = (event: Event) => {
      event.preventDefault();
      delete element.dataset.ready;
    };
    const handleContextRestored = () => {
      if (positions.length) element.dataset.ready = "true";
    };
    element.addEventListener("webglcontextlost", handleContextLoss);
    element.addEventListener("webglcontextrestored", handleContextRestored);
    const move = (event: PointerEvent) => {
      mouseX = (event.clientX / innerWidth - .5) * .30;
      mouseY = (event.clientY / innerHeight - .5) * .18;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const sections = chapters.map(name => ({ name, element: document.getElementById(name) }));
    const interests = Array.from(document.querySelectorAll<HTMLElement>("#personality [data-interest]"));
    const easeChapter = gsap.parseEase("sine.inOut");
    const aboutArtwork = document.querySelector<HTMLElement>(".professional-about-art");
    const aboutPanel = document.querySelector<HTMLElement>("#about-panel");
    const projectKinds = new Map(projects.map(project => [project.id, project.kind]));
    let previousFrame = performance.now();
    let lastLayoutRead = -Infinity;
    let layoutScroll = -1;
    let layoutProject = "";
    let layoutChapter = "";
    let layoutWidth = 0;
    let layoutHeight = 0;
    let staticAbout = false;
    let sectionTops: { name: Chapter; top: number }[] = [];
    let projectBounds: DOMRect | undefined;
    let aboutBounds: DOMRect | undefined;
    let roleBounds: DOMRect | undefined;
    let careerCardBounds: DOMRect | undefined;
    let activeRoleIndex = -1;
    let requestedOpening = 0;
    let careerYaw = 0;
    const careerRun = document.querySelector<HTMLElement>(".professional-experience-run");
    const careerLabels = Array.from(document.querySelectorAll<HTMLButtonElement>("[data-career-label]"));
    const markerWorld = new THREE.Vector3();
    let visibleInterest = "soccer";
    let visibleArtist = "mix";
    let musicPlaying = false;
    let musicPlaybackEnergy = 0;
    let musicPulse = 0;
    let favoriteUrl: string | undefined;
    let skillRoute: Array<{ x: number; y: number }> = [];
    let interestBounds: DOMRect | undefined;
    let skillBounds: DOMRect | undefined;
    let contactBounds: DOMRect | undefined;
    const contactArt = document.querySelector<HTMLElement>(".professional-contact-art");
    const chat = document.querySelector<HTMLElement>(".portfolio-chat");
    const skillMap = document.querySelector<HTMLElement>(".professional-skills");
    let skillArt: ParticleArt = "code";
    const readLayout = (now: number, activeChapter: string, projectId: string) => {
      const scroll = scrollY;
      const changed = scroll !== layoutScroll || projectId !== layoutProject || activeChapter !== layoutChapter || innerWidth !== layoutWidth || innerHeight !== layoutHeight;
      if (now - lastLayoutRead < (changed ? 20 : 140)) return;
      lastLayoutRead = now;
      layoutScroll = scroll;
      layoutProject = projectId;
      layoutChapter = activeChapter;
      layoutWidth = innerWidth;
      layoutHeight = innerHeight;
      staticAbout = document.querySelector(".professional-cover[data-static='true']") !== null;
      sectionTops = sections.flatMap(({ name, element: section }) => section ? [{ name, top: section.getBoundingClientRect().top }] : []);
      projectBounds = activeChapter === "projects" && projectId
        ? document.getElementById(`project-${projectId}`)?.querySelector<HTMLElement>("[data-particle-artwork]")?.getBoundingClientRect() : undefined;
      aboutBounds = aboutArtwork?.getBoundingClientRect();
      if (activeChapter === "experience") {
        roleBounds = careerRun?.querySelector<HTMLElement>(".professional-career-sphere")?.getBoundingClientRect();
        careerCardBounds = careerRun?.querySelector<HTMLElement>(".professional-experience-role[data-active=true]")?.getBoundingClientRect();
      } else {
        roleBounds = undefined;
        careerCardBounds = undefined;
        requestedOpening = 0;
      }
      if (activeChapter === "personality") {
        const visible = interests.map(interest => ({
          interest,
          rect: interest.querySelector<HTMLElement>(".professional-interest-visual")?.getBoundingClientRect(),
        })).filter(({ rect }) => rect && rect.height > 0);
        const hovered = visible.find(({ interest, rect }) => interest.matches(":hover, :focus-within") && rect!.bottom > 0 && rect!.top < innerHeight);
        const nearest = visible.sort((a, b) => Math.abs(a.rect!.top + a.rect!.height / 2 - innerHeight * .48)
          - Math.abs(b.rect!.top + b.rect!.height / 2 - innerHeight * .48))[0];
        const active = hovered ?? nearest;
        visibleInterest = active?.interest.dataset.interest ?? "soccer";
        interestBounds = active?.rect;
        favoriteUrl = active?.interest.dataset.previewFavorite;
        visibleArtist = active?.interest.dataset.musicArtist ?? "mix";
        musicPlaying = active?.interest.dataset.musicPlaying === "true";
        for (const interest of interests) interest.toggleAttribute("data-active-interest", interest === active?.interest);
      } else {
        interestBounds = undefined;
        favoriteUrl = undefined;
      }
      skillBounds = activeChapter === "skills" ? skillMap?.querySelector<HTMLElement>(".professional-skill-art")?.getBoundingClientRect() : undefined;
      contactBounds = activeChapter === "contact" ? contactArt?.getBoundingClientRect() : undefined;
      skillRoute = [];
      if (activeChapter === "skills" && skillBounds && innerWidth > 760) {
        const wire = skillMap?.querySelector<SVGPathElement>(".professional-skill-wires path[data-active=true]");
        const matrix = wire?.getScreenCTM();
        const marker = skillMap?.querySelector<HTMLElement>(".professional-skill-rail button[aria-pressed=true] .professional-skill-node")?.getBoundingClientRect();
        if (wire && matrix && marker) {
          const length = wire.getTotalLength();
          skillRoute.push({ x: marker.left + marker.width / 2, y: marker.top + marker.height / 2 });
          for (let index = 0; index <= 32; index++) {
            const point = wire.getPointAtLength(length * index / 32);
            const projected = new DOMPoint(point.x, point.y).matrixTransform(matrix);
            skillRoute.push({ x: projected.x, y: projected.y });
          }
          skillRoute.push({ x: skillBounds.left + skillBounds.width / 2, y: skillBounds.top + skillBounds.height / 2 });
        }
      }
    };
    const render = (now = performance.now()) => {
      const frameStep = Math.min(4, Math.max(.1, (now - previousFrame) / (1000 / 60)));
      previousFrame = now;
      const frameBlend = (factor: number) => 1 - (1 - factor) ** frameStep;
      const { chapter: activeChapter, theme: activeTheme, activeProject: projectId } = current.current;
      const reduced = motion.matches;
      const scroll = Math.max(0, scrollY);
      const scrollDelta = scroll - previousScroll;
      previousScroll = scroll;
      const requestedMotion = reduced ? 0 : THREE.MathUtils.clamp(scrollDelta / (Math.max(1, frameStep) * innerHeight * .024), -1, 1);
      scrollMotion += (requestedMotion - scrollMotion) * frameBlend(.14);
      const scrollEnergy = Math.abs(scrollMotion);
      scrollPhase += (scroll * .006 - scrollPhase) * frameBlend(.13);
      readLayout(now, activeChapter, projectId);
      if (activeChapter === "experience") {
        activeRoleIndex = Number(careerRun?.dataset.careerRole ?? -1);
        requestedOpening = Number(careerRun?.dataset.careerOpen ?? 0);
      }
      let from = "home";
      let to = "home";
      let transition = 0;
      if (reduced) {
        from = to = activeChapter;
      } else {
        // A single continuous scroll interval joins each pair of chapters.
        for (const { name, top } of sectionTops) {
          if (top > innerHeight * 1.2) break;
          const arrival = name === "about" ? Math.max(.13, 110 / innerHeight) : .38;
          if (top <= innerHeight * arrival) {
            from = to = name;
            continue;
          }
          to = name;
          transition = THREE.MathUtils.clamp((innerHeight * 1.2 - top) / (innerHeight * (1.2 - arrival)), 0, 1);
          break;
        }
      }
      if (activeChapter === "personality" && visibleInterest === "music") {
        from = to = "personality";
        transition = 0;
      }
      const eased = easeChapter(transition);
      const homeWeight = (from === "home" ? 1 - eased : 0) + (to === "home" ? eased : 0);
      const aboutWeight = (from === "about" ? 1 - eased : 0) + (to === "about" ? eased : 0);
      const home = homeWeight > .5;
      const about = aboutWeight > .5;
      const projectVisible = !!(projectBounds && projectBounds.height > 0 && projectBounds.bottom > 80 && projectBounds.top < innerHeight - 80);
      const projectKind = projectKinds.get(projectId);
      const projectShape = projectTargets.get(projectId);
      if (playingProjectId !== projectId) {
        playingProjectId = projectId;
        projectSeconds = 0;
      }
      if (!reduced && projectVisible && projectKind && projectShape) {
        projectSeconds += frameStep / 60 + Math.min(Math.abs(scrollDelta), 80) * .002;
        animateProjectParticles(projectKind, projectShape, animatedProject, projectSeconds);
      }
      const roleVisible = !!(roleBounds && roleBounds.height > 0 && roleBounds.bottom > 65 && roleBounds.top < innerHeight - 65);
      const sphereVisible = !!(roleBounds && roleBounds.height >= 150 && roleVisible);
      careerWeight += ((activeChapter === "experience" && sphereVisible ? 1 : 0) - careerWeight) * frameBlend(.1);
      if (sphereVisible && sphere.length) {
        sphereOpening += (requestedOpening - sphereOpening) * frameBlend(.12);
        const opening = THREE.MathUtils.smoothstep(sphereOpening, 0, 1);
        const manualYaw = careerRun?.dataset.careerYaw;
        const targetYaw = activeRoleIndex >= 0
          ? (activeRoleIndex + .5) / experiences.length * Math.PI * 2 - Math.PI / 2
          : manualYaw === undefined ? elapsed * .35 : Number(manualYaw);
        const turn = Math.atan2(Math.sin(targetYaw - careerYaw), Math.cos(targetYaw - careerYaw));
        careerYaw += turn * frameBlend(activeRoleIndex >= 0 ? .085 : .16);
        if (careerRun) careerRun.dataset.careerCurrentYaw = String(careerYaw);
        const cosine = Math.cos(careerYaw);
        const sine = Math.sin(careerYaw);
        const card = careerCardBounds;
        const scale = Math.max(.1, points.scale.x);
        const depth = .12;
        const cardWorldHeight = 2 * (camera.position.z - depth * scale) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const cardWorldWidth = cardWorldHeight * camera.aspect;
        const halfWidth = card ? (card.width / 2 + 8) / innerWidth * cardWorldWidth / scale : 2.3;
        const halfHeight = card ? (card.height / 2 + 8) / innerHeight * cardWorldHeight / scale : 1.6;
        const centerX = card ? ((card.left + card.width / 2) / innerWidth - .5) * cardWorldWidth / scale - points.position.x / scale : 0;
        const centerY = card ? (.5 - (card.top + card.height / 2) / innerHeight) * cardWorldHeight / scale - points.position.y / scale : 0;
        const perimeter = 4 * (halfWidth + halfHeight);
        for (let i = 0; i < sphere.length; i += 3) {
          const sx = sphere[i] * cosine + sphere[i + 2] * sine;
          const sy = sphere[i + 1];
          const sz = sphere[i + 2] * cosine - sphere[i] * sine;
          if (opening < .001) {
            careerFormation[i] = sx;
            careerFormation[i + 1] = sy;
            careerFormation[i + 2] = sz;
            continue;
          }
          const index = i / 3;
          const group = sphereGroups[index];
          const selected = group === activeRoleIndex;
          const framePoint = selected || index % 3 !== 1;
          const dispersion = sphereDispersion[index];
          const t = (index * .61803398875 % 1) * perimeter;
          let tx: number;
          let ty: number;
          if (t < 2 * halfWidth) {
            tx = -halfWidth + t;
            ty = halfHeight;
          } else if (t < 2 * (halfWidth + halfHeight)) {
            tx = halfWidth;
            ty = halfHeight - (t - 2 * halfWidth);
          } else if (t < 4 * halfWidth + 2 * halfHeight) {
            tx = halfWidth - (t - 2 * (halfWidth + halfHeight));
            ty = -halfHeight;
          } else {
            tx = -halfWidth;
            ty = -halfHeight + t - 4 * halfWidth - 2 * halfHeight;
          }
          const scatter = framePoint ? 1 + dispersion * .018 : 1.24 + dispersion * .60;
          const targetDepth = framePoint ? depth + dispersion * .025 : -.6 - dispersion * .6;
          // The selected cluster flies toward the viewer, then traces the
          // rectangular edge of the role card; the remaining points disperse.
          careerFormation[i] = THREE.MathUtils.lerp(sx, centerX + tx * scatter, opening);
          careerFormation[i + 1] = THREE.MathUtils.lerp(sy, centerY + ty * scatter, opening);
          careerFormation[i + 2] = THREE.MathUtils.lerp(sz, targetDepth, opening);
        }
      }
      const interestShape = interestTargets.get(visibleInterest);
      if (favoriteUrl && positions.length && !requestedFrames.has(favoriteUrl)) {
        const url = favoriteUrl;
        requestedFrames.add(url);
        void loadFavoriteParticleFrame(url, positions.length / 3).then(frame => {
          if (!disposed) favoriteFrames.set(url, frame);
        }).catch(() => {});
      }
      const favoriteFrame = favoriteUrl ? favoriteFrames.get(favoriteUrl) : undefined;
      const interestVisible = !!(interestBounds && interestBounds.bottom > 75 && interestBounds.top < innerHeight - 75);
      const selectedSkillArt = skillMap?.dataset.skillArt as ParticleArt | undefined;
      if (selectedSkillArt && artTargets.has(selectedSkillArt)) skillArt = selectedSkillArt;
      const skillShape = artTargets.get(skillArt);
      const skillVisible = !!(skillBounds && skillBounds.bottom > 75 && skillBounds.top < innerHeight - 75);
      musicPlaybackEnergy += ((musicPlaying && interestVisible && visibleInterest === "music" && !reduced ? 1 : 0) - musicPlaybackEnergy) * frameBlend(.10);
      if (interestVisible && visibleInterest === "music") {
        musicPulse = reduced ? 0 : musicMotionPulse(elapsed, visibleArtist, musicPlaybackEnergy, musicAudioSignal.beat);
        animateMusicParticles(animatedInterest, reduced ? 0 : elapsed, visibleArtist, musicPlaybackEnergy,
          reduced ? 0 : musicAudioSignal.beat, reduced ? 0 : musicAudioSignal.energy,
          reduced ? undefined : musicAudioSignal);
      } else if (!reduced && interestVisible && interestShape) {
        animateInterestParticles(interestArt[visibleInterest] ?? "soccer", interestShape, animatedInterest, elapsed);
      }
      if (!reduced && skillVisible && skillShape) animateSkillParticles(skillArt, skillShape, animatedSkill, elapsed);
      const favoriteKey = favoriteFrame && interestVisible ? favoriteUrl ?? "" : "";
      if (favoriteKey !== previousFavorite) {
        previousFavorite = favoriteKey;
        favoriteBurst = favoriteKey && !reduced ? 1 : 0;
      }
      favoriteBurst *= 1 - frameBlend(.075);
      if (favoriteFrame && interestVisible) displayedFavorite = favoriteFrame;
      const oldFavoriteWeight = favoriteWeight;
      favoriteWeight += ((favoriteFrame && interestVisible ? 1 : 0) - favoriteWeight) * (reduced ? 1 : frameBlend(.12));
      if (displayedFavorite && (favoriteWeight > .001 || oldFavoriteWeight > .001)) {
        for (let index = 0; index < displayColors.length; index++) {
          const desired = THREE.MathUtils.lerp(baseColors[index], (activeTheme === "light" ? displayedFavorite.lightColors : displayedFavorite.colors)[index], favoriteWeight);
          displayColors[index] += (desired - displayColors[index]) * (reduced ? 1 : frameBlend(.16));
        }
        for (let index = 0; index < displaySizes.length; index++) {
          const desired = THREE.MathUtils.lerp(baseSizes[index], (activeTheme === "light" ? displayedFavorite.lightSizes : displayedFavorite.sizes)[index], favoriteWeight);
          displaySizes[index] += (desired - displaySizes[index]) * (reduced ? 1 : frameBlend(.16));
        }
        geometry.attributes.color.needsUpdate = true;
        geometry.attributes.tileSize.needsUpdate = true;
      }
      if (displayedFavorite && favoriteWeight < .001 && oldFavoriteWeight >= .001) {
        displayColors.set(baseColors);
        displaySizes.set(baseSizes);
        geometry.attributes.color.needsUpdate = true;
        geometry.attributes.tileSize.needsUpdate = true;
        displayedFavorite = undefined;
      }
      const projectPaintVisible = activeChapter === "projects" && projectVisible && !!projectShape;
      if (projectPaintVisible && projectShape && projectKind) {
        paintedProject = projectShape;
        projectAccent = {
          game: [.36, .76, 1], ai: [.69, .57, 1], analytics: [.46, .82, 1],
          pipeline: [.35, .94, .78], robot: [1, .70, .40],
        }[projectKind];
      }
      const oldProjectColorWeight = projectColorWeight;
      projectColorWeight += ((projectPaintVisible ? 1 : 0) - projectColorWeight) * (reduced ? 1 : frameBlend(.12));
      if (paintedProject && (projectColorWeight > .001 || oldProjectColorWeight > .001) && favoriteWeight < .001) {
        const structure = [.60, .71, .81];
        const edge = [.86, .93, 1];
        for (let index = 0; index < paintedProject.tones.length; index++) {
          const tone = paintedProject.tones[index];
          const color = tone === 2 ? projectAccent : tone === 1 ? edge : structure;
          for (let channel = 0; channel < 3; channel++) {
            const offset = index * 3 + channel;
            displayColors[offset] = THREE.MathUtils.lerp(baseColors[offset], color[channel], projectColorWeight);
          }
          const size = tone === 2 ? 1.05 : tone === 1 ? .90 : .66;
          displaySizes[index] = THREE.MathUtils.lerp(baseSizes[index], size, projectColorWeight);
        }
        geometry.attributes.color.needsUpdate = true;
        geometry.attributes.tileSize.needsUpdate = true;
      }
      if (paintedProject && projectColorWeight < .001 && oldProjectColorWeight >= .001 && favoriteWeight < .001) {
        displayColors.set(baseColors);
        displaySizes.set(baseSizes);
        geometry.attributes.color.needsUpdate = true;
        geometry.attributes.tileSize.needsUpdate = true;
        paintedProject = undefined;
      }
      const musicVisible = positions.length > 0 && activeChapter === "personality" && interestVisible && visibleInterest === "music";
      if (musicVisible) {
        musicAccent = ({
          mix: [.50, .78, 1], don: [.70, .44, 1], tory: [1, .43, .48],
          celine: [.98, .78, .52], ado: [.43, .88, 1], anirudh: [1, .62, .31], sennarin: [.85, .54, 1], giveon: [.74, .86, .62],
        } as Record<string, number[]>)[visibleArtist] ?? [.50, .78, 1];
      }
      const oldMusicColorWeight = musicColorWeight;
      musicColorWeight += ((musicVisible ? 1 : 0) - musicColorWeight) * (reduced ? 1 : frameBlend(.12));
      if (positions.length && (musicColorWeight > .001 || oldMusicColorWeight > .001) && favoriteWeight < .001 && projectColorWeight < .001) {
        const silver = [.62, .73, .85];
        for (let index = 0; index < displaySizes.length; index++) {
          const band = index % 20;
          const color = band >= 13 ? musicAccent : silver;
          for (let channel = 0; channel < 3; channel++) {
            const offset = index * 3 + channel;
            displayColors[offset] = THREE.MathUtils.lerp(baseColors[offset], color[channel], musicColorWeight);
          }
          displaySizes[index] = THREE.MathUtils.lerp(baseSizes[index], (band >= 13 ? 1.05 : .70) + musicPulse * (band >= 13 ? .40 : .13), musicColorWeight);
        }
        geometry.attributes.color.needsUpdate = true;
        geometry.attributes.tileSize.needsUpdate = true;
      }
      if (positions.length && musicColorWeight < .001 && oldMusicColorWeight >= .001 && favoriteWeight < .001 && projectColorWeight < .001) {
        displayColors.set(baseColors);
        displaySizes.set(baseSizes);
        geometry.attributes.color.needsUpdate = true;
        geometry.attributes.tileSize.needsUpdate = true;
      }
      const aboutTopic = (aboutPanel?.dataset.aboutTopic ?? "about") as ParticleArt;
      const aboutShape = artTargets.get(aboutTopic) ?? targets.about;
      if (!reduced && aboutWeight > .01 && aboutShape) animateSkillParticles(aboutTopic, aboutShape, animatedAbout, elapsed);
      const pulseKey = chat?.dataset.chatPulse ?? "";
      if (activeChapter === "contact" && pulseKey !== lastChatPulse && lastChatPulse !== "") contactPulse = 1;
      lastChatPulse = pulseKey;
      contactPulse += ((chat?.dataset.chatBusy === "true" && activeChapter === "contact" ? .8 : 0) - contactPulse) * frameBlend(.018);
      const contactShape = artTargets.get("contact");
      if (!reduced && activeChapter === "contact" && contactShape) animateContactParticles(contactShape, animatedContact, elapsed, contactPulse);
      const shapeFor = (name: string) => {
        if (name === "about") return !reduced && aboutWeight > .01 && aboutShape ? animatedAbout : aboutShape ?? portrait;
        if (name === "projects") return !reduced && projectVisible && projectKind && projectShape
          ? animatedProject : projectShape?.positions ?? targets.projects ?? portrait;
        if (name === "experience") return sphereVisible && careerFormation.length ? careerFormation : sphere.length ? sphere : targets.experience ?? portrait;
        if (name === "skills") return !reduced && skillVisible && skillShape ? animatedSkill : skillShape ?? targets.skills ?? portrait;
        if (name === "personality") return favoriteFrame && interestVisible ? favoriteFrame.positions : interestVisible && interestShape && (!reduced || visibleInterest === "music") ? animatedInterest : interestShape ?? targets.personality ?? portrait;
        if (name === "contact" && activeChapter === "contact" && !reduced && contactShape) return animatedContact;
        return targets[name as Chapter] ?? portrait;
      };
      const fromShape = shapeFor(from);
      const toShape = shapeFor(to);
      const tunnelProgress = Math.sin(transition * Math.PI);
      const requestedFlight = reduced ? 0 : tunnelProgress ** 1.5 * .53;
      flight += (requestedFlight - flight) * frameBlend(.085);
      const speed = reduced ? 1 : frameBlend(home && entrance.spread > 0 ? .018 + (1 - entrance.spread) * .07 : .10);
      const travel = tunnelProgress * 5.0;
      const tunnelScale = 1 + tunnelProgress * .18;
      const projectWeight = activeChapter === "projects" && projectVisible && projectShape ? 1 - flight : 0;
      if (positions.length) {
        for (let i = 0; i < positions.length; i += 3) {
          // The tunnel expands around the viewer as its points travel forward in depth.
          const x = THREE.MathUtils.lerp(fromShape[i], toShape[i], eased);
          const y = THREE.MathUtils.lerp(fromShape[i + 1], toShape[i + 1], eased);
          const z = THREE.MathUtils.lerp(fromShape[i + 2], toShape[i + 2], eased);
          // A scroll-driven ripple passes through the artwork and settles naturally.
          const wave = Math.sin(y * 2.1 + x * .8 + scrollPhase) * scrollEnergy * (1 - homeWeight * .75);
          const rebuild = activeChapter === "personality" ? favoriteBurst : 0;
          positions[i] += (THREE.MathUtils.lerp(x + wave * .055 + tunnel[i] * rebuild * .10, tunnel[i] * tunnelScale, flight) - positions[i]) * speed;
          positions[i + 1] += (THREE.MathUtils.lerp(y + scrollMotion * .055 + wave * .065 + tunnel[i + 1] * rebuild * .10, tunnel[i + 1] * tunnelScale, flight) - positions[i + 1]) * speed;
          positions[i + 2] += (THREE.MathUtils.lerp(z + wave * .29 + tunnel[i + 2] * rebuild * .18, tunnel[i + 2] + travel, flight) - positions[i + 2]) * speed;
          const selected = sphereGroups[i / 3] === activeRoleIndex;
          const highlight = sphereHighlights[i / 3] ?? 0;
          const framePoint = selected || (i / 3) % 3 !== 1;
          const shellOpacity = THREE.MathUtils.lerp(.44 + highlight * .56, framePoint ? 1 : .22, sphereOpening);
          const projectTone = projectShape?.tones[i / 3] ?? 0;
          const projectOpacity = projectTone === 2 ? 1 : projectTone === 1 ? .88 : .64;
          pointOpacities[i / 3] = (1 - careerWeight * (1 - shellOpacity)) * THREE.MathUtils.lerp(1, projectOpacity, projectWeight);
        }
        geometry.attributes.position.needsUpdate = true;
        geometry.attributes.pointOpacity.needsUpdate = true;
      }
      elapsed += reduced ? 0 : .011 * frameStep;
      const rotation = (about ? Math.sin(elapsed * .45) * .10 : home ? mouseX : (Math.sin(elapsed * .55) * .18 + mouseX * .5)) + scrollMotion * .10 * (1 - homeWeight);
      points.rotation.y += ((reduced || (activeChapter === "experience" && activeRoleIndex >= 0) ? 0 : rotation * (1 - flight) * (1 - favoriteWeight * .88)) - points.rotation.y) * frameBlend(.045);
      points.rotation.x += ((reduced || (activeChapter === "experience" && activeRoleIndex >= 0) ? 0 : (about ? 0 : home ? mouseY : (.16 + mouseY + scrollMotion * .12)) * (1 - flight) * (1 - favoriteWeight * .88)) - points.rotation.x) * frameBlend(.045);
      const drift = home || about || reduced ? 0 : Math.sin(elapsed) * .13;
      const portraitYOffset = (camera.aspect >= .9 ? -.63 : .12) * homeWeight;
      const visualBounds = about && !staticAbout ? aboutBounds : activeChapter === "experience" ? roleBounds : activeChapter === "skills" ? skillBounds : activeChapter === "personality" ? interestBounds : activeChapter === "contact" ? contactBounds : projectBounds;
      const visualVisible = visualBounds && visualBounds.height > 0 && visualBounds.bottom > 40 && visualBounds.top < innerHeight - 65;
      const visibleHeight = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const visibleWidth = visibleHeight * camera.aspect;
      const offset = camera.aspect < .9 ? 0 : Math.min(1.55, camera.aspect * .8) * (1 - Math.max(homeWeight, aboutWeight));
      const projectX = visualVisible ? ((visualBounds.left + visualBounds.width / 2) / innerWidth - .5) * visibleWidth : offset;
      const projectY = visualVisible ? (.5 - (visualBounds.top + visualBounds.height / 2) / innerHeight) * visibleHeight : drift;
      points.position.y += ((visualVisible ? projectY * (1 - flight) : drift * (1 - flight) + portraitYOffset) - points.position.y) * frameBlend(visualVisible ? .14 : .07);
      points.position.x += ((visualVisible ? projectX : offset) * (1 - flight) - points.position.x) * frameBlend(.10);
      const portraitScale = camera.aspect < .9 ? 1.07 : 1.16;
      const formationScale = visualVisible
        ? Math.min(visualBounds.width / innerWidth * visibleWidth / 4.35, visualBounds.height / innerHeight * visibleHeight / (activeChapter === "experience" && sphereVisible ? 4.1 : 3.1)) * (activeChapter === "experience" ? 1.04 : activeChapter === "personality" ? (visibleInterest === "music" ? .86 : .96) : activeChapter === "skills" ? .91 : activeChapter === "projects" ? .95 : .81)
        : backgroundScale;
      const targetScale = THREE.MathUtils.lerp(formationScale, portraitScale, homeWeight);
      const scale = THREE.MathUtils.lerp(points.scale.x, targetScale, frameBlend(.10));
      points.scale.setScalar(scale);
      camera.position.z += ((restingCameraZ - flight * 1.60 - scrollEnergy * .23 * (1 - homeWeight)) - camera.position.z) * frameBlend(.12);
      const contentOpacity = visualVisible ? .84 : activeChapter === "contact" || (activeChapter === "personality" && visibleInterest === "music") ? 0 : ["projects", "experience", "skills", "personality"].includes(activeChapter) ? .065 : camera.aspect < .9 ? .15 : .26;
      const restingOpacity = THREE.MathUtils.lerp(contentOpacity, 1, Math.max(homeWeight, aboutWeight, favoriteWeight)) * (staticAbout ? 1 - aboutWeight : 1);
      material.opacity += (THREE.MathUtils.lerp(restingOpacity, .66, flight) - material.opacity) * frameBlend(.085);
      material.size = THREE.MathUtils.lerp(.032, .058, homeWeight) + projectWeight * .007 + flight * .016 + scrollEnergy * .006 * (1 - homeWeight) + careerWeight * sphereOpening * .010 + favoriteWeight * .011;
      material.color.set(activeTheme === "light" ? home ? "#506b8a" : "#315575" : "#ffffff");
      if (favoriteWeight > .001) material.color.lerp(photoTint, favoriteWeight);
      const signalVisible = activeChapter === "skills" && skillVisible && skillRoute.length > 1 && !reduced;
      signalMaterial.opacity += ((signalVisible ? .85 : 0) - signalMaterial.opacity) * frameBlend(.12);
      signalMaterial.color.set(activeTheme === "light" ? "#315575" : "#c5e0ff");
      if (signalVisible) {
        const segments = skillRoute.length - 1;
        for (let index = 0; index < signalCount; index++) {
          const progress = (elapsed * .45 + (index % 4) * .25 + Math.floor(index / 4) / (signalCount / 4) * .12) % 1;
          const segment = progress * segments;
          const start = skillRoute[Math.min(segments - 1, Math.floor(segment))];
          const end = skillRoute[Math.min(segments, Math.floor(segment) + 1)];
          const x = THREE.MathUtils.lerp(start.x, end.x, segment % 1) + Math.sin(index * 2.399) * 1.3;
          const y = THREE.MathUtils.lerp(start.y, end.y, segment % 1) + Math.cos(index * 2.399) * 1.3;
          signalPositions[index * 3] = (x / innerWidth - .5) * visibleWidth;
          signalPositions[index * 3 + 1] = (.5 - y / innerHeight) * visibleHeight;
          signalPositions[index * 3 + 2] = .025;
        }
        signalGeometry.attributes.position.needsUpdate = true;
      }
      atmosphere.rotation.z = reduced ? 0 : elapsed * .017;
      atmosphere.rotation.y = reduced ? 0 : Math.sin(elapsed * .25) * .08;
      // The field also responds to small scrolls between chapter boundaries.
      atmosphere.position.y += ((-scrollMotion * .52) - atmosphere.position.y) * frameBlend(.10);
      atmosphere.position.z += ((scrollEnergy * .95 + flight * 1.4) - atmosphere.position.z) * frameBlend(.10);
      atmosphereMaterial.color.set(activeTheme === "light" ? "#627d99" : "#9baec5");
      atmosphereMaterial.size = .017 + scrollEnergy * .017;
      const ambientOpacity = home ? .28 : .08 + scrollEnergy * .48 + flight * .34;
      atmosphereMaterial.opacity += ((reduced ? 0 : ambientOpacity) - atmosphereMaterial.opacity) * frameBlend(.08);
      const flightValue = flight.toFixed(2);
      if (element.dataset.flight !== flightValue) element.dataset.flight = flightValue;
      if (careerLabels.length) {
        points.updateMatrixWorld(true);
        camera.updateMatrixWorld(true);
        const cosine = Math.cos(careerYaw);
        const sine = Math.sin(careerYaw);
        const stage = careerLabels[0].parentElement?.getBoundingClientRect();
        if (stage) careerLabels.forEach((label, index) => {
          const center = careerCenters[index];
          if (!center || !sphereVisible || activeRoleIndex >= 0 || careerWeight < .45) {
            label.style.opacity = "0";
            label.style.pointerEvents = "none";
            return;
          }
          markerWorld.set(center.x * cosine + center.z * sine, center.y, center.z * cosine - center.x * sine);
          const front = markerWorld.z;
          markerWorld.applyMatrix4(points.matrixWorld).project(camera);
          const x = (markerWorld.x * .5 + .5) * innerWidth - stage.left;
          const y = (.5 - markerWorld.y * .5) * innerHeight - stage.top;
          label.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%)`;
          const visibility = THREE.MathUtils.smoothstep(front, .16, .9) * careerWeight;
          label.style.opacity = String(visibility);
          label.style.pointerEvents = visibility > .45 ? "auto" : "none";
        });
      }
      renderer.render(scene, camera);
      if (positions.length && !element.hasAttribute("data-ready") && !renderer.getContext().isContextLost()) element.dataset.ready = "true";
      frame = requestAnimationFrame(render);
    };
    render();
    return () => {
      disposed = true;
      entranceTween?.kill();
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      element.removeEventListener("webglcontextlost", handleContextLoss);
      element.removeEventListener("webglcontextrestored", handleContextRestored);
      geometry.dispose();
      material.dispose();
      signalGeometry.dispose();
      signalMaterial.dispose();
      atmosphereGeometry.dispose();
      atmosphereMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return <div className="professional-particle-field" aria-hidden="true">
    <div className="professional-atmosphere">
      <svg className="professional-signature" viewBox="0 0 1200 700" fill="none" aria-hidden="true">
        <path className="professional-signature-trace" pathLength="1" d="M 483 218 C 525 119 463 93 379 133 C 287 177 309 241 405 278 C 538 328 455 429 321 459 C 239 477 167 440 201 395 C 221 365 272 358 306 368 M 493 452 C 539 370 585 240 615 183 C 639 134 657 153 647 221 L 605 405 C 665 324 718 241 747 241 C 777 241 732 351 739 397 C 794 314 856 249 883 257 C 916 268 860 367 890 405 C 920 446 1007 374 1056 330 M 507 432 L 510 433 M 950 419 L 954 420 M 114 515 C 338 484 553 450 776 434 C 937 421 1042 429 1126 442" />
        <path className="professional-signature-orbit" pathLength="1" d="M -120 477 C 190 114 646 22 1058 139 C 1288 204 1299 424 1014 547 C 680 690 205 646 -64 487" />
        <path className="professional-signature-orbit professional-signature-orbit-secondary" pathLength="1" d="M -100 580 C 312 612 639 167 1300 91" />
      </svg>
      <div className="professional-ambient-glow" />
    </div>
    <img hidden src={portfolioBase + "sanjey-portrait-color.svg"} alt="" />
    <canvas ref={canvas} />
  </div>;
}
