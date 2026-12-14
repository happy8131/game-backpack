import type { Particle } from './world';

// 작은 조각 효과 (흙먼지, 색종이). 화면 좌표(세계 단위) 기준이고 코스와 함께 움직이지 않는다.

const PARTICLE_GRAVITY = 900;

type BurstOptions = {
  x: number;
  y: number;
  count: number;
  colors: readonly string[];
  // 튀어 나가는 빠르기 범위
  speed: number;
  // 위쪽으로만 튈지 (흙먼지), 사방으로 튈지
  upward: boolean;
  size: number;
  life: number;
  gravity: boolean;
};

// 한 점에서 조각을 여러 개 튀긴다
export function spawnBurst(particles: Particle[], options: BurstOptions): void {
  'worklet';
  for (let i = 0; i < options.count; i++) {
    const angle = options.upward ? -Math.PI * (0.1 + Math.random() * 0.8) : Math.random() * Math.PI * 2;
    const speed = options.speed * (0.4 + Math.random() * 0.6);
    const life = options.life * (0.6 + Math.random() * 0.4);
    particles.push({
      x: options.x,
      y: options.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life,
      maxLife: life,
      size: options.size * (0.6 + Math.random() * 0.6),
      color: options.colors[i % options.colors.length],
      gravity: options.gravity,
    });
  }
}

// 위쪽 가장자리를 따라 색종이를 뿌린다 (클리어 축하)
export function spawnConfetti(particles: Particle[], width: number, colors: readonly string[]): void {
  'worklet';
  for (let i = 0; i < 60; i++) {
    const life = 1.6 + Math.random() * 1.2;
    particles.push({
      x: Math.random() * width,
      y: -10 - Math.random() * 60,
      vx: (Math.random() - 0.5) * 80,
      vy: 60 + Math.random() * 120,
      life,
      maxLife: life,
      size: 4 + Math.random() * 4,
      color: colors[i % colors.length],
      gravity: false,
    });
  }
}

// 조각을 움직이고 수명이 다한 조각은 뺀다
export function updateParticles(particles: Particle[], dt: number): Particle[] {
  'worklet';
  const alive: Particle[] = [];
  for (const particle of particles) {
    particle.life -= dt;
    if (particle.life <= 0) continue;
    if (particle.gravity) particle.vy += PARTICLE_GRAVITY * dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    alive.push(particle);
  }
  return alive;
}
