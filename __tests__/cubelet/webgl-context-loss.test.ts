import { CubeView, WebGlCubeRenderer, type FrameScheduler, type GlCubePalette } from '@nexustimer/cubelet/webgl'
import { WebGlPolyRenderer, type PolyFrame, type PolyMesh } from '@nexustimer/cubelet/webgl/poly'

const PALETTE: GlCubePalette = {
  colors: Array.from({ length: 6 }, () => [1, 1, 1] as const),
  dimColors: Array.from({ length: 6 }, () => [0.2, 0.2, 0.2] as const),
  ignored: [0.3, 0.3, 0.3],
  body: [0, 0, 0]
}

class ManualScheduler implements FrameScheduler {
  #callbacks = new Map<number, (now: number) => void>()
  #next = 1

  request(callback: (now: number) => void): number {
    const handle = this.#next++
    this.#callbacks.set(handle, callback)
    return handle
  }

  cancel(handle: number): void {
    this.#callbacks.delete(handle)
  }

  get pending(): number {
    return this.#callbacks.size
  }

  run(now: number): void {
    const callbacks = [...this.#callbacks.values()]
    this.#callbacks.clear()
    for (const callback of callbacks) callback(now)
  }
}

const fakeGl = () => {
  let lost = false
  let live = new Set<object>()
  const counts = { programs: 0 }
  const overrides: Record<string, unknown> = {
    isContextLost: () => lost,
    isProgram: (program: object) => live.has(program),
    createProgram: () => {
      const program = {}
      live.add(program)
      counts.programs++
      return program
    },
    getShaderParameter: () => true,
    getProgramParameter: () => true
  }
  const gl = new Proxy(overrides, {
    get: (target, key) => {
      if (typeof key !== 'string') return undefined
      if (key in target) return target[key]
      return /^[A-Z0-9_]+$/.test(key) ? 0 : () => ({})
    }
  }) as unknown as WebGL2RenderingContext
  return {
    gl,
    counts,
    lose: () => {
      lost = true
      live = new Set()
    },
    restore: () => {
      lost = false
    }
  }
}

const sizedCanvas = (context: (type: string) => unknown = () => null) => {
  const canvas = document.createElement('canvas')
  Object.defineProperty(canvas, 'clientWidth', { value: 100 })
  Object.defineProperty(canvas, 'clientHeight', { value: 100 })
  canvas.getContext = context as HTMLCanvasElement['getContext']
  return canvas
}

const webglCanvas = (gl: WebGL2RenderingContext) => sizedCanvas((type) => (type === 'webgl2' ? gl : null))

const contextLostEvent = () => new Event('webglcontextlost', { cancelable: true })

describe('WebGlCubeRenderer after a lost context', () => {
  it('keeps its own canvas restorable and rebuilds once the context returns', () => {
    const fake = fakeGl()
    const canvas = webglCanvas(fake.gl)
    const scheduler = new ManualScheduler()
    const view = new CubeView({
      size: 3,
      canvas,
      renderer: new WebGlCubeRenderer(() => canvas),
      palette: PALETTE,
      scheduler
    })
    view.show('R')
    scheduler.run(0)
    expect(fake.counts.programs).toBe(1)

    const lost = contextLostEvent()
    canvas.dispatchEvent(lost)
    expect(lost.defaultPrevented).toBe(true)
    fake.lose()
    view.show('U')
    expect(() => scheduler.run(16)).not.toThrow()
    expect(fake.counts.programs).toBe(1)

    fake.restore()
    canvas.dispatchEvent(new Event('webglcontextrestored'))
    expect(scheduler.pending).toBe(1)
    scheduler.run(32)
    expect(fake.counts.programs).toBe(2)
    view.dispose()
  })

  it('moves a shared renderer to a fresh canvas', () => {
    const fakes = [fakeGl(), fakeGl()]
    let created = 0
    const renderer = new WebGlCubeRenderer(() => webglCanvas(fakes[created++]!.gl))
    const scheduler = new ManualScheduler()
    const target = sizedCanvas((type) => (type === '2d' ? { clearRect: () => {}, drawImage: () => {} } : null))
    const view = new CubeView({ size: 3, canvas: target, renderer, palette: PALETTE, scheduler })
    view.show('R')
    scheduler.run(0)
    expect(created).toBe(1)

    fakes[0]!.lose()
    view.show('U')
    scheduler.run(16)
    expect(created).toBe(2)
    expect(fakes[1]!.counts.programs).toBe(1)
    view.dispose()
  })
})

describe('WebGlPolyRenderer after a lost context', () => {
  const mesh = {
    positions: new Float32Array(9),
    normals: new Float32Array(9),
    centers: new Float32Array(9),
    cores: new Float32Array(3),
    indices: new Uint32Array([0, 1, 2])
  } as unknown as PolyMesh
  const frame: PolyFrame = {
    width: 100,
    height: 100,
    projection: new Float32Array(16),
    view: new Float32Array(16),
    scale: 1,
    ambient: 0.7,
    mesh,
    colors: new Float32Array(9),
    motions: []
  } as unknown as PolyFrame

  it('skips frames while lost and rebuilds its resources after a restore', () => {
    const fake = fakeGl()
    const canvas = webglCanvas(fake.gl)
    const renderer = WebGlPolyRenderer.create(canvas)!
    renderer.render(frame)
    expect(fake.counts.programs).toBe(1)

    const lost = contextLostEvent()
    canvas.dispatchEvent(lost)
    expect(lost.defaultPrevented).toBe(true)
    fake.lose()
    expect(() => renderer.render(frame)).not.toThrow()
    expect(fake.counts.programs).toBe(1)

    fake.restore()
    renderer.render(frame)
    expect(fake.counts.programs).toBe(2)
    renderer.dispose()
  })
})
