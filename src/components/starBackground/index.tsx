"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * WebGL 深空粒子背景（skybox）：
 * 三层星点，全部冷色——白 / 冷灰 / 极淡蓝，没有一个暖色，
 * 因为整站的层级是靠明度阶梯和线型做的，背景一旦带色相就会跟内容打架。
 * 随鼠标视差缓慢偏移，随页面滚动轻微推进。
 *
 * prefers-reduced-motion 下只渲染一帧静态星空，不起 rAF、不挂滚动与指针监听。
 * 标签页切到后台时暂停渲染循环。
 */
const StarBackground = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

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

    const makeStars = (
      count: number,
      spread: number,
      size: number,
      colors: number[],
      opacity = 0.9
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
        opacity,
        sizeAttenuation: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      return new THREE.Points(geometry, material);
    };

    const WHITE = 0xdfe7f2;
    const PALE = 0x9fb6cc;
    const GRAY = 0x7c8798;

    /* 近景粒子刻意压了一档：数量 140→100、尺寸 1.5→1.2、白色占比 1/2→1/4、
       整层透明度 0.9→0.7。它们是三层里最大、移动最快的，不加限制会抢正文和图纸的注意力 */
    const far = makeStars(1600, 240, 0.5, [WHITE, WHITE, GRAY], 0.9);
    const mid = makeStars(600, 180, 0.85, [WHITE, GRAY, PALE], 0.85);
    const near = makeStars(100, 140, 1.2, [WHITE, PALE, GRAY, GRAY], 0.7);
    scene.add(far, mid, near);

    const dispose = () => {
      renderer.dispose();
      starTexture.dispose();
      [far, mid, near].forEach((p) => {
        p.geometry.dispose();
        (p.material as THREE.Material).dispose();
      });
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };

    if (reduceMotion) {
      renderer.render(scene, camera);
      const onResizeStill = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.render(scene, camera);
      };
      window.addEventListener("resize", onResizeStill);
      return () => {
        window.removeEventListener("resize", onResizeStill);
        dispose();
      };
    }

    const pointer = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };
    let scrollY = window.scrollY;
    let raf = 0;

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

    let elapsed = 0;
    let last = performance.now();
    const animate = (now: number) => {
      raf = requestAnimationFrame(animate);
      // 标签页切到后台时浏览器会停掉 rAF，切回来那一帧的 delta 会是几十分钟，
      // 不夹一下星空就会瞬移
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      elapsed += dt;
      const t = elapsed;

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
    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="star-field pointer-events-none fixed inset-0 z-0"
      style={{
        background:
          "radial-gradient(ellipse 120% 80% at 50% -10%, #0b1018 0%, #05070b 55%, #030407 100%)",
      }}
    />
  );
};

export default StarBackground;
