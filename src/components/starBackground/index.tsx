"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * WebGL 深空粒子背景：
 * 三层星点（远景细密 / 中景 / 近景亮粒，带青-紫-品红着色），
 * 随鼠标视差缓慢偏移，随页面滚动轻微推进，营造"深空航行"感。
 */
const StarBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 60;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const makeStars = (
      count: number,
      spread: number,
      size: number,
      colors: number[]
    ) => {
      const positions = new Float32Array(count * 3);
      const colorAttr = new Float32Array(count * 3);
      const color = new THREE.Color();
      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * spread;
        positions[i * 3 + 1] = (Math.random() - 0.5) * spread;
        positions[i * 3 + 2] = (Math.random() - 0.5) * spread;
        color.setHex(colors[Math.floor(Math.random() * colors.length)]);
        colorAttr[i * 3] = color.r;
        colorAttr[i * 3 + 1] = color.g;
        colorAttr[i * 3 + 2] = color.b;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute("color", new THREE.BufferAttribute(colorAttr, 3));
      const material = new THREE.PointsMaterial({
        size,
        map: starTexture,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      return new THREE.Points(geometry, material);
    };

    // 圆形粒子贴图：默认 Points 是方块，必须加 sprite 纹理才是星星
    const makeStarTexture = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d")!;
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, "rgba(255,255,255,1)");
      gradient.addColorStop(0.25, "rgba(255,255,255,0.85)");
      gradient.addColorStop(0.6, "rgba(255,255,255,0.2)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
      const texture = new THREE.CanvasTexture(canvas);
      texture.needsUpdate = true;
      return texture;
    };
    const starTexture = makeStarTexture();

    const WHITE = 0xd8dee8;
    const TEAL = 0x6fa8a0;
    const GRAY = 0x8a93a3;

    const far = makeStars(1600, 240, 0.5, [WHITE, WHITE, GRAY]);
    const mid = makeStars(600, 180, 0.85, [WHITE, GRAY, TEAL]);
    const near = makeStars(140, 140, 1.5, [WHITE, WHITE, TEAL, GRAY]);
    scene.add(far, mid, near);

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let scrollY = 0;

    const onPointerMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    let raf = 0;
    const timer = new THREE.Timer();
    const animate = () => {
      raf = requestAnimationFrame(animate);
      timer.update();
      const t = timer.getElapsed();

      pointer.x += (target.x - pointer.x) * 0.03;
      pointer.y += (target.y - pointer.y) * 0.03;

      far.rotation.y = t * 0.008 + pointer.x * 0.02;
      far.rotation.x = pointer.y * 0.02;
      mid.rotation.y = -t * 0.015 + pointer.x * 0.04;
      mid.rotation.x = pointer.y * 0.04;
      near.rotation.y = t * 0.02 + pointer.x * 0.07;
      near.rotation.x = pointer.y * 0.07;

      const scrollOffset = scrollY * 0.01;
      far.position.y = scrollOffset * 0.4;
      mid.position.y = scrollOffset * 0.8;
      near.position.y = scrollOffset * 1.4;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      starTexture.dispose();
      [far, mid, near].forEach((p) => {
        p.geometry.dispose();
        (p.material as THREE.Material).dispose();
      });
      container.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{
        background:
          "radial-gradient(ellipse 120% 80% at 50% -10%, #0c1119 0%, #05070a 55%, #030407 100%)",
      }}
    />
  );
};

export default StarBackground;
