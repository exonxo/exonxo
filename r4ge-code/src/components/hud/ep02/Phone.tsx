import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FONTS, POST} from '../../../brand/tokens';
import {EASE, pop, ramp} from '../../../lib/anim';
import {Grain} from '../../fx/Grain';
import {WordmarkWall} from '../../fx/BrandTexture';
import {textWidth} from '../metrics';
import {CREW, DISPLAY} from './common';

/**
 * Generic phone UI (no real app names / logos / artwork). Pure functions of `frame` (absolute).
 *   PhoneBanner — notification banner that drops in from the top (inside the safe area).
 *   PhoneScreen — full-frame phone mock (bezel, status bar, home bar) that hosts screen content.
 *   GroupChat   — the "R4GE SUNDAY CREW" chat, incl. the THREE MONTHS LATER… card (LaterCard).
 */

const UI = '"Poppins", Inter, sans-serif';

/* ------------------------------------------------------------------ banner */

/**
 * Beats: at = drops in (spring, ~10 f), exitAt = slides back up (8 f; default at + 70).
 * Default: left 80, top 268, width 800.
 */
export const PhoneBanner: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  sender?: string;
  initials?: string;
  avatarColor?: string;
  avatarInk?: string;
  message?: string;
  time?: string;
  /** small line above the sender (generic, e.g. "MESSAGE") */
  app?: string;
  x?: number;
  y?: number;
  width?: number;
}> = ({
  frame: f,
  at = 0,
  exitAt,
  sender = 'Latif',
  initials = CREW.LATIF.initials,
  avatarColor = CREW.LATIF.accent,
  avatarInk = CREW.LATIF.on,
  message = 'Almost there, bro.',
  time = 'now',
  app = 'MESSAGE',
  x = 80,
  y = 268,
  width = 800,
}) => {
  const end = exitAt ?? at + 70;
  if (f < at || f >= end + 8) return null;
  const inK = pop(f, at, 14, 170, 0.7);
  const outK = ramp(f, end, end + 8, EASE.in);
  const h = 178;
  const ty = y - (1 - inK) * (h + y) - outK * (h + y + 20);
  const msgK = ramp(f, at + 5, at + 12, EASE.out);
  return (
    <div style={{position: 'absolute', left: x, top: ty, width, height: h, borderRadius: 44, background: 'rgba(30,30,32,0.94)', boxShadow: '0 22px 50px rgba(0,0,0,0.45), inset 0 0 0 1.5px rgba(255,255,255,0.08)', overflow: 'hidden'}}>
      {/* avatar */}
      <div style={{position: 'absolute', left: 30, top: (h - 104) / 2, width: 104, height: 104, borderRadius: 52, background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{fontFamily: UI, fontWeight: 800, fontSize: 40, color: avatarInk, letterSpacing: '0.02em'}}>{initials}</div>
      </div>
      <div style={{position: 'absolute', left: 30 + 104 + 28, right: 34, top: 30}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 14}}>
            <div style={{fontFamily: UI, fontWeight: 600, fontSize: 40, color: '#FFFFFF'}}>{sender}</div>
            <div style={{fontFamily: UI, fontWeight: 500, fontSize: 20, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.45)'}}>{app}</div>
          </div>
          <div style={{fontFamily: UI, fontWeight: 500, fontSize: 26, color: 'rgba(255,255,255,0.55)'}}>{time}</div>
        </div>
        <div style={{marginTop: 8, fontFamily: UI, fontWeight: 500, fontSize: 40, color: 'rgba(255,255,255,0.92)', whiteSpace: 'nowrap', opacity: msgK, transform: `translateY(${((1 - msgK) * 8).toFixed(1)}px)`}}>{message}</div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ phone mock */

/** Phone geometry (frame px). The screen is the content box children are laid out in (absolute). */
export const PHONE = {x: 130, y: 120, w: 800, h: 1760, bezel: 18, radius: 112} as const;
export const SCREEN = {x: PHONE.x + PHONE.bezel, y: PHONE.y + PHONE.bezel, w: PHONE.w - PHONE.bezel * 2, h: PHONE.h - PHONE.bezel * 2} as const;

/**
 * Beats: at = rises from below (14 f), exitAt = drops out (10 f). `zoom` pushes the whole phone in
 * (scale about `zoomOrigin`, frame px) for a slow crickets push.
 */
export const PhoneScreen: React.FC<{
  frame: number;
  at?: number;
  exitAt?: number;
  time?: string;
  background?: string;
  zoom?: number;
  zoomOrigin?: {x: number; y: number};
  children?: React.ReactNode;
}> = ({frame: f, at = 0, exitAt, time = '9:14', background = '#111112', zoom = 1, zoomOrigin = {x: 540, y: 760}, children}) => {
  if (f < at) return null;
  const inK = ramp(f, at, at + 14, EASE.out);
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 10, EASE.in);
  if (outK >= 1) return null;
  const ty = (1 - inK) * 1900 + outK * 1900;
  const sw = SCREEN.w;
  return (
    <AbsoluteFill style={{transform: `translateY(${ty.toFixed(1)}px) scale(${zoom.toFixed(4)})`, transformOrigin: `${zoomOrigin.x}px ${zoomOrigin.y}px`}}>
      {/* body */}
      <div style={{position: 'absolute', left: PHONE.x - 4, top: PHONE.y - 4, width: PHONE.w + 8, height: PHONE.h + 8, borderRadius: PHONE.radius + 4, background: 'linear-gradient(135deg, #5B5E63 0%, #2B2C2F 40%, #4A4C50 100%)', boxShadow: '0 40px 90px rgba(0,0,0,0.55)'}} />
      <div style={{position: 'absolute', left: PHONE.x, top: PHONE.y, width: PHONE.w, height: PHONE.h, borderRadius: PHONE.radius, background: '#050505'}} />
      {/* screen */}
      <div style={{position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: PHONE.radius - PHONE.bezel, background, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -SCREEN.x, top: -SCREEN.y, width: 1080, height: 1920}}>{children}</div>
        {/* status bar */}
        <div style={{position: 'absolute', left: 64, top: 34, fontFamily: UI, fontWeight: 600, fontSize: 32, color: '#FFFFFF'}}>{time}</div>
        <div style={{position: 'absolute', left: sw / 2 - 120, top: 24, width: 240, height: 66, borderRadius: 33, background: '#000'}} />
        <svg width={170} height={40} style={{position: 'absolute', right: 52, top: 34}} viewBox="0 0 170 40">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 12} y={26 - i * 7} width={8} height={10 + i * 7} rx={2} fill="#FFFFFF" />
          ))}
          <path d="M66,14 a26,26 0 0,1 36,0 M72,21 a17,17 0 0,1 24,0 M78,28 a8,8 0 0,1 12,0" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
          <rect x={112} y={8} width={46} height={24} rx={7} stroke="rgba(255,255,255,0.6)" strokeWidth={2.5} fill="none" />
          <rect x={116} y={12} width={30} height={16} rx={4} fill="#FFFFFF" />
          <rect x={160} y={16} width={4} height={8} rx={2} fill="rgba(255,255,255,0.6)" />
        </svg>
        {/* home bar */}
        <div style={{position: 'absolute', left: sw / 2 - 130, bottom: 22, width: 260, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.8)'}} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ THREE MONTHS LATER… */

/**
 * Sitcom time card in the post look (charcoal + wordmark wall, white/red display caps).
 * Beats: at = slams in, exitAt = cuts out (4 f). Full frame.
 */
export const LaterCard: React.FC<{frame: number; at?: number; exitAt?: number; lines?: [string, string]}> = ({frame: f, at = 0, exitAt, lines = ['THREE MONTHS', 'LATER…']}) => {
  if (f < at) return null;
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 4, EASE.in);
  if (outK >= 1) return null;
  const t = f - at;
  const k1 = ramp(t, 0, 6, EASE.out);
  const k2 = ramp(t, 5, 11, EASE.out);
  const s1 = Math.min(150, 760 / textWidth(lines[0], 'headline', 1, -0.02));
  const s2 = Math.min(210, 760 / textWidth(lines[1], 'headline', 1, -0.02));
  // the ellipsis ticks in dot by dot
  const base = lines[1].replace(/…$/, '');
  const dots = lines[1].endsWith('…') ? Math.min(3, Math.max(0, Math.floor((t - 10) / 5) + 1)) : 0;
  return (
    <AbsoluteFill style={{background: POST.charcoal, opacity: 1 - outK}}>
      <WordmarkWall />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 640, textAlign: 'center'}}>
        <div style={{...DISPLAY, fontSize: s1, lineHeight: 0.95, letterSpacing: '-0.02em', color: POST.white, opacity: k1, transform: `translateY(${((1 - k1) * 30).toFixed(1)}px)`}}>{lines[0]}</div>
        <div style={{...DISPLAY, fontSize: s2, lineHeight: 0.95, letterSpacing: '-0.02em', color: POST.red, opacity: k2, transform: `translateY(${((1 - k2) * 30).toFixed(1)}px)`, marginTop: 10}}>
          {base}
          <span style={{opacity: dots >= 1 ? 1 : 0}}>.</span>
          <span style={{opacity: dots >= 2 ? 1 : 0}}>.</span>
          <span style={{opacity: dots >= 3 ? 1 : 0}}>.</span>
        </div>
      </div>
      <Grain frame={f} opacity={0.05} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ group chat */

const Ticks: React.FC<{double: boolean; read: boolean}> = ({double, read}) => {
  const c = read ? '#FFFFFF' : 'rgba(255,255,255,0.6)';
  return (
    <svg width={42} height={22} viewBox="0 0 42 22">
      <path d="M2,12 L9,19 L22,4" stroke={c} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {double && <path d="M16,17 L18,19 L31,4" stroke={c} strokeWidth={3.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

const Chip: React.FC<{text: string; y: number; opacity?: number}> = ({text, y, opacity = 1}) => (
  <div style={{position: 'absolute', left: SCREEN.x, width: SCREEN.w, top: y, display: 'flex', justifyContent: 'center', opacity}}>
    <div style={{padding: '8px 22px', borderRadius: 14, background: 'rgba(255,255,255,0.09)', fontFamily: UI, fontWeight: 600, fontSize: 22, letterSpacing: '0.12em', color: 'rgba(255,255,255,0.6)'}}>{text}</div>
  </div>
);

export type GroupChatBeats = {
  /** THREE MONTHS LATER… card slams in */
  laterAt: number;
  /** phone rises; the card cuts out here */
  phoneAt: number;
  /** "Bro, photos?" pops in (send whoosh) */
  sendAt: number;
  /** ✓ -> ✓✓ delivered */
  deliveredAt: number;
  /** ✓✓ turn blue + "Seen by 5" (optional; undefined = never read) */
  seenAt?: number;
  /** "Creator is typing…" appears (optional) */
  typingAt?: number;
  /** ...and disappears (crickets) */
  typingOut?: number;
  /** phone leaves (optional) */
  exitAt?: number;
};
export const GROUP_CHAT_BEATS: GroupChatBeats = {laterAt: 0, phoneAt: 40, sendAt: 58, deliveredAt: 66, seenAt: 82, typingAt: 100, typingOut: 128};

/**
 * Captain's phone. Context above (dimmed): the Creator's promise from the ride day; then TODAY and
 * the outgoing "Bro, photos?". Then nothing. A slow push-in starts at sendAt so the silence plays.
 * Messages sit between y ≈ 560 and 1120 (above the caption band); the header at y ≈ 250–330.
 */
export const GroupChat: React.FC<{
  frame: number;
  beats?: Partial<GroupChatBeats>;
  /** outgoing message */
  message?: string;
  /** the old promise shown above */
  promise?: string;
  promiseFrom?: string;
  seenCount?: number;
  /** show the THREE MONTHS LATER… card (default true) */
  laterCard?: boolean;
  /** charcoal + wordmark wall behind the phone (default true; false = transparent, the scene shows) */
  backdrop?: boolean;
}> = ({frame: f, beats: b0, message = 'Bro, photos?', promise = "I'll send the photos tonight, bhai.", promiseFrom = 'Creator', seenCount = 5, laterCard = true, backdrop = true}) => {
  const b = {...GROUP_CHAT_BEATS, ...b0};
  const push = 1 + 0.07 * ramp(f, b.sendAt + 10, b.sendAt + 150, EASE.inOut);
  const headerY = SCREEN.y + 104;
  const sendK = pop(f, b.sendAt, 13, 220, 0.6);
  const sent = f >= b.sendAt;
  const delivered = f >= b.deliveredAt;
  const seen = b.seenAt !== undefined && f >= b.seenAt;
  const typing = b.typingAt !== undefined && f >= b.typingAt && f < (b.typingOut ?? Infinity);
  const typingK = b.typingAt === undefined ? 0 : ramp(f, b.typingAt, b.typingAt + 5, EASE.out) * (1 - ramp(f, b.typingOut ?? 1e9, (b.typingOut ?? 1e9) + 3, EASE.in));
  const msgW = textWidth(message, 'inter800', 46) * 1.02 + 72 + 120;
  const bubbleY = 880;
  const wm = 30;
  const wmW = (wm * 3654) / 699;
  return (
    <>
      {backdrop && f >= b.phoneAt && (
        <AbsoluteFill style={{background: POST.charcoal}}>
          <WordmarkWall />
        </AbsoluteFill>
      )}
      <PhoneScreen frame={f} at={b.phoneAt} exitAt={b.exitAt} zoom={push} zoomOrigin={{x: 700, y: 900}} time="9:14">
        {/* chat wallpaper: faint wordmark wall */}
        <div style={{position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h}}>
          <WordmarkWall color="#151516" tile={210} />
        </div>
        {/* header */}
        <div style={{position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: 230, background: 'rgba(24,24,26,0.96)', borderBottom: '1.5px solid rgba(255,255,255,0.08)'}} />
        <svg width={40} height={60} style={{position: 'absolute', left: SCREEN.x + 30, top: headerY + 18}} viewBox="0 0 40 60">
          <path d="M28,8 L8,30 L28,52" stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{position: 'absolute', left: SCREEN.x + 88, top: headerY, width: 96, height: 96, borderRadius: 48, background: POST.charcoal, border: `3px solid ${POST.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
          <Img src={staticFile('brand/r4ge-logo-white.png')} style={{width: 72, display: 'block'}} />
        </div>
        <div style={{position: 'absolute', left: SCREEN.x + 206, top: headerY + 10}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 44}}>
            <Img src={staticFile('brand/r4ge-wordmark-white.png')} style={{height: wm, width: wmW, display: 'block'}} />
            <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 36, color: '#FFFFFF', letterSpacing: '0.01em'}}>SUNDAY CREW</div>
          </div>
          <div style={{fontFamily: UI, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.5)', marginTop: 4, whiteSpace: 'nowrap', height: 34}}>
            {typing ? <span style={{color: '#7FD08A', opacity: typingK}}>{promiseFrom} is typing…</span> : 'Captain, Latif, Chaprii, Creator, +2'}
          </div>
        </div>
        {/* context: the promise (ride day) */}
        <Chip text="SUNDAY · 3 MONTHS AGO" y={SCREEN.y + 290} opacity={0.8} />
        <div style={{position: 'absolute', left: SCREEN.x + 34, top: SCREEN.y + 370, maxWidth: 600, padding: '18px 26px 16px', borderRadius: '8px 30px 30px 30px', background: '#2A2A2D', opacity: 0.72}}>
          <div style={{fontFamily: UI, fontWeight: 600, fontSize: 24, color: CREW.CREATOR.accent}}>{promiseFrom}</div>
          <div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 34, color: '#FFFFFF', marginTop: 4, lineHeight: 1.25}}>{promise}</div>
          <div style={{textAlign: 'right', fontFamily: UI, fontWeight: 500, fontSize: 20, color: 'rgba(255,255,255,0.45)', marginTop: 6}}>11:42 AM</div>
        </div>
        <Chip text="TODAY" y={bubbleY - 90} />
        {/* outgoing */}
        {sent && (
          <div style={{position: 'absolute', right: 1080 - (SCREEN.x + SCREEN.w - 34), top: bubbleY, transformOrigin: '100% 100%', transform: `scale(${(0.6 + 0.4 * sendK).toFixed(4)}) translateY(${((1 - sendK) * 40).toFixed(1)}px)`, opacity: Math.min(1, sendK * 1.6)}}>
            <div style={{minWidth: Math.min(560, msgW), padding: '22px 30px 18px 34px', borderRadius: '34px 34px 8px 34px', background: POST.red, boxSizing: 'border-box'}}>
              <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 46, color: POST.white, whiteSpace: 'nowrap'}}>{message}</div>
              <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 4}}>
                <div style={{fontFamily: UI, fontWeight: 500, fontSize: 22, color: 'rgba(255,255,255,0.8)'}}>9:14 PM</div>
                <Ticks double={delivered} read={seen} />
              </div>
            </div>
          </div>
        )}
        {seen && (
          <div style={{position: 'absolute', right: 1080 - (SCREEN.x + SCREEN.w - 40), top: bubbleY + 160, fontFamily: UI, fontWeight: 500, fontSize: 24, color: 'rgba(255,255,255,0.55)', opacity: ramp(f, b.seenAt ?? 0, (b.seenAt ?? 0) + 6)}}>
            Seen by {seenCount}
          </div>
        )}
        {/* typing bubble */}
        {typingK > 0.01 && (
          <div style={{position: 'absolute', left: SCREEN.x + 34, top: bubbleY + 230, padding: '22px 30px', borderRadius: '8px 30px 30px 30px', background: '#2A2A2D', display: 'flex', gap: 12, opacity: typingK, transform: `scale(${(0.8 + 0.2 * typingK).toFixed(3)})`, transformOrigin: '0% 0%'}}>
            {[0, 1, 2].map((i) => {
              const ph = ((f - (b.typingAt ?? 0)) / 6 - i * 0.6) % 3;
              const up = ph > 0 && ph < 1 ? Math.sin(ph * Math.PI) : 0;
              return <div key={i} style={{width: 18, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.65)', transform: `translateY(${(-up * 8).toFixed(1)}px)`, opacity: 0.5 + up * 0.5}} />;
            })}
          </div>
        )}
        {/* input bar */}
        <div style={{position: 'absolute', left: SCREEN.x + 30, top: SCREEN.y + SCREEN.h - 150, width: SCREEN.w - 60, height: 86, borderRadius: 43, background: '#232326', display: 'flex', alignItems: 'center', paddingLeft: 34, boxSizing: 'border-box'}}>
          <div style={{fontFamily: UI, fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.35)'}}>Message</div>
        </div>
      </PhoneScreen>
      {laterCard && <LaterCard frame={f} at={b.laterAt} exitAt={b.phoneAt} />}
      {/* a soft ink frame for the slow push */}
      <AbsoluteFill style={{pointerEvents: 'none', boxShadow: 'inset 0 0 220px rgba(0,0,0,0.35)', opacity: ramp(f, b.phoneAt, b.phoneAt + 20)}} />
    </>
  );
};
