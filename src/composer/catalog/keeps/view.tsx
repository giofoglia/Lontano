// Keepsakes on screen: a cached picture per keepsake (painted once, when it first comes into view),
// and the enlarged view, which relights the same painting live in one small WebGL canvas.
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import './keeps.css'

type RenderMod = typeof import('./render')
let mod: RenderMod | null = null
let modP: Promise<RenderMod> | null = null
const loadRender = () => (modP ??= import('./render').then(m => (mod = m)))

const dpr = () => (typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1)

// photographed keepsakes (public/keeps: 600 x 840, and 120 x 168 under t/ for the lists); the painted
// ones remain as the fallback for any id without a photograph
const PHOTOS = new Set(('violet pansy forgetmenot lavender daisy poppy edelweiss clover rosepetals buttercup fern ginkgo maple oak olive ivy '
  + 'feather feather-jay feather-pheasant feather-peacock feather-owl feather-swan ticket steamer theatre tram luggage-label calling-card '
  + 'playing-card map music clipping telegram recipe bookmark postcard ribbon thread lace seahorse shell coin wing key teatag matchbook '
  + 'sketch silhouette tag').split(' '))

type KeepImgProps = { id: string; width?: number | string; className?: string; alt?: string; eager?: boolean }

/** One keepsake as a picture resting on the page. */
export function KeepImg(props: KeepImgProps) {
  return PHOTOS.has(props.id) ? <PhotoKeep {...props} /> : <PaintedKeep {...props} />
}

function PhotoKeep({ id, width = 80, className, alt = '', eager }: KeepImgProps) {
  const small = typeof width === 'number' && width <= 100
  const style: CSSProperties = { width: typeof width === 'number' ? width + 'px' : width }
  return (
    <span className={'ks-art is-ready is-photo' + (className ? ' ' + className : '')} style={style} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      <img src={`${import.meta.env.BASE_URL}keeps/${small ? 't/' : ''}${id}.webp`} alt="" draggable={false} decoding="async" loading={eager ? 'eager' : 'lazy'} />
    </span>
  )
}

/** A painted keepsake. Shows a faint placeholder until it is painted. */
function PaintedKeep({ id, width = 80, className, alt = '', eager }: { id: string; width?: number | string; className?: string; alt?: string; eager?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [src, setSrc] = useState<string | null>(() => (mod && typeof width === 'number' ? mod.peekKeepsake(id, mod.scaleFor(width, dpr())) : null))
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let live = true
    const go = () => {
      const w = el.getBoundingClientRect().width || (typeof width === 'number' ? width : 120)
      loadRender().then(m => {
        if (!live) return
        if (!m.hasPainter(id)) { setMissing(true); return }
        const S = m.scaleFor(w, dpr()), hit = m.peekKeepsake(id, S)
        if (hit) { setSrc(hit); return }
        m.keepsakeUrl(id, S).then(u => { if (live && u) setSrc(u) })
      })
    }
    if (eager || typeof IntersectionObserver === 'undefined') { go(); return () => { live = false } }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go() } }, { rootMargin: '300px' })
    io.observe(el)
    return () => { live = false; io.disconnect() }
  }, [id, width, eager])
  const style: CSSProperties = { width: typeof width === 'number' ? width + 'px' : width }
  return (
    <span ref={ref} className={'ks-art' + (src ? ' is-ready' : '') + (missing ? ' is-missing' : '') + (className ? ' ' + className : '')} style={style} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      {src ? <img src={src} alt="" draggable={false} decoding="async" /> : <span className="ks-ph" />}
    </span>
  )
}

// ---------- the enlarged view ----------
const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'
const FS = `precision mediump float;
uniform sampler2D A,N,T;uniform vec3 L;uniform vec2 sh;varying vec2 uv;
void main(){
  vec4 a=texture2D(A,uv),n=texture2D(N,uv),m=texture2D(T,uv);
  float soft=texture2D(N,uv-sh).a,tight=texture2D(T,uv-sh*.3).b;
  float sa=1.-(1.-.5*tight)*(1.-.38*soft);
  vec2 q=n.xy*2.-1.;vec3 nn=vec3(q,sqrt(max(0.,1.-dot(q,q))));
  float d=max(0.,dot(nn,L))/max(.3,L.z);
  float lit=min(1.7,.34+.66*d)*n.z;
  vec3 H=normalize(L+vec3(0.,0.,1.));
  float s=m.r>0.?m.r*pow(max(0.,dot(nn,H)),5.+m.g*m.g*190.)*(.5+m.g):0.;
  vec3 sc=mix(vec3(1.),a.rgb*1.5,m.r*m.r);
  vec3 c=a.rgb*lit+sc*s;
  vec3 shc=vec3(.1,.063,.03);
  gl_FragColor=vec4(c*a.a+shc*sa*(1.-a.a),a.a+sa*(1.-a.a));
}`
const L0 = [-0.5, -0.62, 0.62]

function setupGL(cv: HTMLCanvasElement, maps: NonNullable<ReturnType<RenderMod['paintKeepsake']>>['maps']) {
  if (!maps) return null
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false })
  if (!gl) return null
  const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s }
  const pr = gl.createProgram()!
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr)
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null
  gl.useProgram(pr)
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const tex = (unit: number, name: string, data: ArrayBufferView) => {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, maps.w, maps.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(data.buffer, data.byteOffset, data.byteLength))
    gl.uniform1i(gl.getUniformLocation(pr, name), unit)
  }
  tex(0, 'A', maps.albedo); tex(1, 'N', maps.nrm); tex(2, 'T', maps.mat)
  cv.width = maps.w; cv.height = maps.h; gl.viewport(0, 0, maps.w, maps.h)
  const uL = gl.getUniformLocation(pr, 'L'), uS = gl.getUniformLocation(pr, 'sh')
  return {
    draw(px: number, py: number) {
      let x = L0[0] - px * 0.55, y = L0[1] - py * 0.55, z = L0[2]
      const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l
      const k = 0.68 * maps.lift * maps.S / Math.max(0.35, z)
      gl.uniform3f(uL, x, y, z); gl.uniform2f(uS, (-x * k) / maps.w, (-y * k) / maps.h)
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    dispose() { gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}

/** The showpiece: the keepsake large and crisp, tilting a little under the pointer or with the phone,
 *  its highlights and shadow moving with the light. Still for people who prefer reduced motion. */
export function KeepsakeStage({ id, name, note, noteFont }: { id: string; name: string; note?: string; noteFont?: string }) {
  const wrap = useRef<HTMLDivElement>(null)
  const cvRef = useRef<HTMLCanvasElement>(null)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = wrap.current, cv = cvRef.current
    if (!el || !cv) return
    let gone = false, raf = 0, gl: ReturnType<typeof setupGL> = null
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const tgt = { x: 0, y: 0 }, cur = { x: 0, y: 0 }
    const tick = () => {
      raf = 0
      cur.x += (tgt.x - cur.x) * 0.14; cur.y += (tgt.y - cur.y) * 0.14
      el.style.setProperty('--rx', (-cur.y * 7).toFixed(2) + 'deg'); el.style.setProperty('--ry', (cur.x * 7).toFixed(2) + 'deg')
      gl?.draw(cur.x, cur.y)
      if (Math.abs(tgt.x - cur.x) + Math.abs(tgt.y - cur.y) > 0.002) raf = requestAnimationFrame(tick)
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick) }
    const onMove = (e: PointerEvent) => { const r = el.getBoundingClientRect(); tgt.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)); tgt.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1)); kick() }
    const onLeave = () => { tgt.x = 0; tgt.y = 0; kick() }
    const onTilt = (e: DeviceOrientationEvent) => { if (e.gamma == null || e.beta == null) return; tgt.x = Math.max(-1, Math.min(1, e.gamma / 25)); tgt.y = Math.max(-1, Math.min(1, (e.beta - 40) / 25)); kick() }
    if (PHOTOS.has(id)) {
      // a photograph: no relighting, only the tilt under the finger
      if (!still) { el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave) }
      return () => { gone = true; cancelAnimationFrame(raf); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave) }
    }
    // paint after the dialog has appeared; the cached picture shows meanwhile
    const timer = setTimeout(() => {
      loadRender().then(m => {
        if (gone) return
        const w = el.getBoundingClientRect().width || 400
        const S = Math.min(8, Math.max(4, (w * Math.min(2.5, dpr())) / 94))
        const out = m.paintKeepsake(id, S, !still)
        if (!out || gone) return
        gl = still ? null : setupGL(cv, out.maps)
        if (!gl) { cv.width = out.canvas.width; cv.height = out.canvas.height; cv.getContext('2d')?.drawImage(out.canvas, 0, 0) }
        else gl.draw(0, 0)
        setLive(true)
        if (!still) {
          el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave)
          window.addEventListener('deviceorientation', onTilt)
        }
      })
    }, 30)
    // the GPU took the context back: show the photograph again instead of a blank canvas
    const onLost = () => { if (!gone) setLive(false) }
    cv.addEventListener('webglcontextlost', onLost)
    return () => {
      gone = true; clearTimeout(timer); cancelAnimationFrame(raf)
      cv.removeEventListener('webglcontextlost', onLost)
      gl?.dispose()
      el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); window.removeEventListener('deviceorientation', onTilt)
    }
  }, [id])
  return (
    <figure className="ks-stage">
      <div ref={wrap} className={'ks-stage-obj' + (live ? ' is-live' : '')}>
        <KeepImg id={id} width="100%" eager className="ks-stage-low" />
        {/* a fresh canvas per keepsake: one whose context was released can never be reused */}
        <canvas key={id} ref={cvRef} className="ks-stage-cv" role="img" aria-label={name} />
      </div>
      <figcaption className="ks-stage-cap">
        <span className="ks-stage-name">{name}</span>
        {note && <span className="ks-stage-note" style={{ fontFamily: noteFont }}>{note}</span>}
      </figcaption>
    </figure>
  )
}
