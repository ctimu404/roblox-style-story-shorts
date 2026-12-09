import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';

// Generic Remotion finishing pass for every story. All data comes from props.json written by library/remotion_pass.py
export type StoryProps = {
  video: string; duration: number; segs: [number, number][];
  lines: [string, number, number, string | null, number?][][]; capTop?: number;
  hook: {words: string[]; accent: number; endSeg: number} | null;
  slams: [number, string, string][];
  cuts: number[]; shaky: [number, number, number][];
  rewind: {seg: number; text: string} | null;
  end: {lines: string[]; sub: string; choices: string[]; pos: 'center' | 'top'} | null;
};

const FONT = "'Arial Black', 'Impact', 'Arial', sans-serif";
const Outline: React.CSSProperties = {WebkitTextStroke: '14px #0b0a0d', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,.45)'};
// fit text into width: Arial Black uppercase ~0.82em per char, plus outline
const fit = (txt: string, max: number, maxW = 960) => Math.min(max, Math.floor(maxW / (Math.max(1, txt.length) * 0.82 + 0.3)));
const clean = (s: string) => s.toUpperCase().replace(/[^A-Z\-']/g, '');

const Grain: React.FC<{seed: number}> = ({seed}) => (
  <svg width="100%" height="100%" style={{position: 'absolute', inset: 0, opacity: 0.1, mixBlendMode: 'overlay'}}>
    <filter id={`g${seed}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} /></filter>
    <rect width="100%" height="100%" filter={`url(#g${seed})`} />
  </svg>
);
const Big: React.FC<{children: React.ReactNode; size: number; color: string; scale: number; rot?: number; opacity?: number}> = ({children, size, color, scale, rot = 0, opacity = 1}) => (
  <span style={{fontFamily: FONT, fontSize: size, fontWeight: 900, color, transform: `scale(${scale}) rotate(${rot}deg)`, display: 'inline-block', whiteSpace: 'nowrap', opacity, ...Outline}}>{children}</span>
);

export const StoryComp: React.FC<StoryProps> = (p) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, width} = useVideoConfig();
  const t = frame / fps;
  const S = p.segs, N = S.length;
  const at = (k: number) => S[Math.min(k, N - 1)][0];
  const en = (k: number) => S[Math.min(k, N - 1)][0] + S[Math.min(k, N - 1)][1];
  const st = (k: number) => (k <= 0 ? 0 : at(k) - 0.25);
  const segEnd = (k: number) => (k + 1 < N ? st(k + 1) : p.duration);
  const words = p.lines.flat();

  const slams = p.slams.map(([k, w, c]) => {
    const hit = words.find((x) => clean(x[0]) === clean(w) && x[1] >= st(k) - 0.1 && x[1] < segEnd(k));
    return hit ? {t: hit[1], word: w, color: c} : null;
  }).filter(Boolean) as {t: number; word: string; color: string}[];

  // camera feel
  const cutTimes = p.cuts.map(st);
  const lastCut = [0, ...cutTimes].filter((c) => c <= t).pop() ?? 0;
  const sinceCut = t - lastCut;
  const push = 1.02 + Math.min(sinceCut, 6) * 0.012;
  const punch = lastCut > 0 ? (1 - spring({frame: frame - lastCut * fps, fps, config: {damping: 12, stiffness: 200}})) * 0.07 : 0;
  const slamNow = slams.filter((s) => t >= s.t).pop();
  const slamHit = slamNow ? Math.exp(-(t - slamNow.t) * 6) : 0;
  const shakyAmp = p.shaky.reduce((m, [a, b, amp]) => (t >= st(a) && t < st(b) ? Math.max(m, amp) : m), 0);
  const shake = 20 * slamHit + 6 * shakyAmp;
  const sx = Math.sin(frame * 2.7) * shake, sy = Math.cos(frame * 3.1) * shake * 0.8;
  const zoom = push + punch + slamHit * 0.05;
  const flash = sinceCut < 0.12 && lastCut > 0 ? 1 - sinceCut / 0.12 : 0;

  // rewind
  const rwT = p.rewind ? st(p.rewind.seg) : -1;
  const rw = p.rewind && t >= rwT && t < segEnd(p.rewind.seg) - 0.05 ? 1 : 0;
  const rwIn = interpolate(t, [rwT, rwT + 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const rgb = 16 * slamHit + (rw ? 22 * (1 - rwIn) : 0);

  // hook title
  const hookEnd = p.hook ? st(p.hook.endSeg) - 0.15 : -1;
  const toTop = spring({frame: frame - 1.6 * fps, fps, config: {damping: 16, stiffness: 120}});
  const hookOn = p.hook && t < hookEnd + 0.2 ? interpolate(t, [hookEnd - 0.1, hookEnd + 0.15], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;

  // captions
  const slamOwns = slamNow && t - slamNow.t < 1.1;
  const lineIdx = p.lines.findIndex((L) => t >= L[0][1] - 0.05 && t < L[L.length - 1][2] + 0.15);
  const endT = en(N - 1) + 0.1;
  const showCaps = lineIdx >= 0 && !slamOwns && !rw && !(p.end && t >= endT);
  const capTop = p.capTop ?? 1290;

  const endS = spring({frame: frame - endT * fps, fps, config: {damping: 11, stiffness: 160}});
  const progress = frame / (durationInFrames - 1);
  const vid = staticFile(p.video);

  return (
    <AbsoluteFill style={{backgroundColor: '#000', overflow: 'hidden'}}>
      {rgb > 0.5 && [{c: 'sepia(1) saturate(8) hue-rotate(-50deg)', dx: -rgb}, {c: 'sepia(1) saturate(8) hue-rotate(140deg)', dx: rgb}].map((l, i) => (
        <AbsoluteFill key={i} style={{opacity: 0.35, mixBlendMode: 'screen', transform: `translate(${sx + l.dx}px, ${sy}px) scale(${zoom})`}}>
          <OffthreadVideo src={vid} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: l.c}} />
        </AbsoluteFill>
      ))}
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${zoom})`, filter: `contrast(1.08) saturate(${rw ? 0.15 : 1.1}) brightness(${rw ? 0.8 : 1})`}}>
        <OffthreadVideo src={vid} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {rw > 0 && <AbsoluteFill style={{opacity: 0.8, background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.08) 0px, rgba(255,255,255,.08) 3px, transparent 3px, transparent 9px)', transform: `translateY(${(frame * 37) % 90}px)`}} />}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.6) 100%)'}} />
      <Grain seed={frame % 12} />
      <AbsoluteFill style={{backgroundColor: 'white', opacity: flash * 0.6}} />

      {p.hook && hookOn > 0 && (
        <AbsoluteFill style={{alignItems: 'center', opacity: hookOn}}>
          <div style={{position: 'absolute', top: interpolate(toTop, [0, 1], [760, 300]), transform: `scale(${interpolate(toTop, [0, 1], [1.15, 0.72])})`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', width: width * 0.88 / interpolate(toTop, [0, 1], [1.15, 0.72])}}>
            {p.hook.words.map((w, i) => {
              const s = spring({frame: frame - (0.05 + i * 0.18) * fps, fps, config: {damping: 9, stiffness: 180}});
              return <span key={i} style={{fontFamily: FONT, fontSize: fit(w, 124, 900 / 1.15), fontWeight: 900, color: i === p.hook!.accent ? '#ff3b3b' : '#fff', transform: `scale(${Math.max(0, s)}) rotate(${interpolate(s, [0, 1], [i % 2 ? 12 : -12, i === p.hook!.accent ? -3 : 0])}deg)`, display: 'inline-block', margin: '0 20px', whiteSpace: 'nowrap', ...Outline}}>{w}</span>;
            })}
          </div>
        </AbsoluteFill>
      )}

      {showCaps && (
        <AbsoluteFill style={{alignItems: 'center'}}>
          <div style={{position: 'absolute', top: capTop, display: 'flex', justifyContent: 'center', width: width * 0.96, flexWrap: 'wrap'}}>
            {p.lines[lineIdx].map(([w, a, b, col, dl], i) => {
              const active = t >= a && t < b + 0.1, shown = t >= a - 0.02;
              const pop = spring({frame: frame - a * fps, fps, config: {damping: 10, stiffness: 260}});
              return <span key={i} style={{fontFamily: FONT, fontSize: 92, fontWeight: 900, display: 'inline-block', margin: '0 16px', opacity: shown ? 1 : 0, color: dl ? (active ? '#9ff0ff' : '#5fd6ff') : (active ? (col ?? '#ffe14a') : '#fff'), transform: `scale(${shown ? 0.9 + 0.14 * Math.min(1.2, pop) * (active ? 1 : 0.5) : 0.7}) translateY(${active ? -8 : 0}px)`, ...Outline}}>{w}</span>;
            })}
          </div>
        </AbsoluteFill>
      )}

      {slamOwns && slamNow && (() => {
        const s = spring({frame: frame - slamNow.t * fps, fps, config: {damping: 14, stiffness: 260}});
        const fade = interpolate(t - slamNow.t, [0.85, 1.1], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const size = fit(slamNow.word, 200, 940);
        return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}><Big size={size} color={slamNow.color} scale={Math.max(0.92, 1 + 2 * (1 - s))} rot={-4} opacity={fade}>{slamNow.word}</Big></AbsoluteFill>;
      })()}

      {rw > 0 && p.rewind && (() => {
        const txt = p.rewind.text;
        const n = Math.floor(interpolate(t, [rwT + 0.1, rwT + 0.6], [0, txt.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad)}));
        return (
          <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
            <span style={{fontFamily: "'Courier New', monospace", fontSize: 78, fontWeight: 900, color: '#fff', whiteSpace: 'nowrap', background: 'rgba(0,0,0,.55)', padding: '14px 26px', borderRadius: 10, transform: `translateX(${frame % 4 === 0 ? 6 : 0}px)`, textShadow: '-4px 0 #ff2a5a, 4px 0 #22e8ff, 0 6px 0 #000'}}>{'◀◀ '}{txt.slice(0, n)}{frame % 10 < 5 ? '_' : ' '}</span>
          </AbsoluteFill>
        );
      })()}

      {p.end && t >= endT && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: p.end.pos === 'top' ? 'flex-start' : 'center', paddingTop: p.end.pos === 'top' ? 330 : 0, gap: 18}}>
          {p.end.lines.map((L, i) => (
            <Big key={i} size={fit(L, i === p.end!.lines.length - 1 ? 112 : 96, 950)} color={i === p.end!.lines.length - 1 ? '#ff3b3b' : '#fff'} scale={Math.max(0, spring({frame: frame - (endT + i * 0.15) * fps, fps, config: {damping: 9, stiffness: 180}}))} rot={i % 2 ? 2 : -2}>{L}</Big>
          ))}
          {p.end.choices.length > 0 && (
            <div style={{marginTop: 24, display: 'flex', gap: 40}}>
              {p.end.choices.map((c, i) => {
                const s = spring({frame: frame - (endT + 0.35 + i * 0.12) * fps, fps, config: {damping: 10, stiffness: 200}});
                return <div key={c} style={{width: 210, height: 210, borderRadius: 105, background: i ? '#ffb040' : '#9a9ea6', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.max(0, s)})`, boxShadow: i ? '0 0 60px #ffb040' : 'none', border: '10px solid #111', fontFamily: FONT, fontSize: 92, color: '#1a1a1a'}}>{c}</div>;
              })}
            </div>
          )}
          <Big size={fit(p.end.sub, 56, 950)} color="#ffe14a" scale={Math.max(0, spring({frame: frame - (endT + 0.6) * fps, fps}))}>{p.end.sub}</Big>
        </AbsoluteFill>
      )}

      <div style={{position: 'absolute', left: 0, bottom: 0, height: 10, width: `${progress * 100}%`, background: 'linear-gradient(90deg,#ff3b3b,#ffc93a)'}} />
    </AbsoluteFill>
  );
};
