import type { TurnMotion } from '../../geometry/axis-turn-system'
import { allowContextRestore, isContextUsable } from '../context-loss'
import type { CubeMaterial } from '../cube-material'
import type { Mat4 } from '../mat4'
import { applyStudioMaterial } from '../studio-lighting'
import type { PolyMesh } from './poly-mesh'
import { MAX_MOTIONS, POLY_ATTRIBUTE, createPolyProgram } from './poly-shader'

export interface PolyFrame {
  readonly width: number
  readonly height: number
  readonly projection: Mat4
  readonly view: Mat4
  readonly scale: number
  readonly ambient: number
  readonly mesh: PolyMesh
  readonly colors: Float32Array
  readonly motions: readonly TurnMotion[]
  readonly material?: CubeMaterial | null
}

interface Uploaded {
  readonly mesh: PolyMesh
  readonly indexCount: number
}

interface Resources {
  readonly program: WebGLProgram
  readonly vao: WebGLVertexArrayObject
  readonly buffers: Record<'position' | 'normal' | 'center' | 'color' | 'core' | 'index', WebGLBuffer>
  readonly uniform: (name: string) => WebGLUniformLocation | null
}

const createResources = (gl: WebGL2RenderingContext): Resources => {
  const program = createPolyProgram(gl)
  gl.useProgram(program)
  gl.enable(gl.DEPTH_TEST)
  const vao = gl.createVertexArray()!
  const buffers = {
    position: gl.createBuffer()!,
    normal: gl.createBuffer()!,
    center: gl.createBuffer()!,
    color: gl.createBuffer()!,
    core: gl.createBuffer()!,
    index: gl.createBuffer()!
  }
  gl.bindVertexArray(vao)
  for (const name of ['position', 'normal', 'center', 'color'] as const) {
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name])
    gl.enableVertexAttribArray(POLY_ATTRIBUTE[name])
    gl.vertexAttribPointer(POLY_ATTRIBUTE[name], 3, gl.FLOAT, false, 0, 0)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffers.core)
  gl.enableVertexAttribArray(POLY_ATTRIBUTE.core)
  gl.vertexAttribPointer(POLY_ATTRIBUTE.core, 1, gl.FLOAT, false, 0, 0)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index)
  const locations = new Map<string, WebGLUniformLocation | null>()
  const uniform = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name))
    return locations.get(name)!
  }
  return { program, vao, buffers, uniform }
}

export class WebGlPolyRenderer {
  readonly #gl: WebGL2RenderingContext
  #resources: Resources | null
  #uploaded: Uploaded | null = null
  #colors: Float32Array | null = null
  #disposed = false

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    gl: WebGL2RenderingContext
  ) {
    this.#gl = gl
    this.#resources = createResources(gl)
    allowContextRestore(canvas)
  }

  static create(canvas: HTMLCanvasElement): WebGlPolyRenderer | null {
    try {
      const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true })
      return gl ? new WebGlPolyRenderer(canvas, gl) : null
    } catch {
      return null
    }
  }

  render(frame: PolyFrame): void {
    const resources = this.#liveResources()
    if (!resources) return
    const gl = this.#gl
    const { uniform } = resources
    if (this.canvas.width !== frame.width || this.canvas.height !== frame.height) {
      this.canvas.width = frame.width
      this.canvas.height = frame.height
    }
    gl.useProgram(resources.program)
    gl.bindVertexArray(resources.vao)
    this.#upload(resources, frame)

    gl.viewport(0, 0, frame.width, frame.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniformMatrix4fv(uniform('u_projection'), false, frame.projection)
    gl.uniformMatrix4fv(uniform('u_view'), false, frame.view)
    gl.uniform1f(uniform('u_scale'), frame.scale)
    gl.uniform1f(uniform('u_ambient'), frame.ambient)
    const material = frame.material ?? null
    applyStudioMaterial(gl, uniform, material)
    gl.uniform3fv(uniform('u_core'), material?.core ?? [0, 0, 0])
    gl.uniform1f(uniform('u_coreStrength'), material?.core ? 1 : 0)
    const motions = frame.motions.slice(0, MAX_MOTIONS)
    gl.uniform1i(uniform('u_motionCount'), motions.length)
    motions.forEach((motion, i) => {
      gl.uniform3f(uniform(`u_axis[${i}]`), motion.axis[0]!, motion.axis[1]!, motion.axis[2]!)
      gl.uniform1f(uniform(`u_above[${i}]`), motion.above)
      gl.uniform1f(uniform(`u_angle[${i}]`), motion.angle)
    })
    gl.drawElements(gl.TRIANGLES, this.#uploaded!.indexCount, gl.UNSIGNED_INT, 0)
  }

  dispose(): void {
    this.#disposed = true
    const resources = this.#resources
    this.#resources = null
    if (!resources) return
    const gl = this.#gl
    for (const buffer of Object.values(resources.buffers)) gl.deleteBuffer(buffer)
    gl.deleteVertexArray(resources.vao)
    gl.deleteProgram(resources.program)
  }

  #liveResources(): Resources | null {
    if (this.#disposed) return null
    if (this.#resources && isContextUsable(this.#gl, this.#resources.program)) return this.#resources
    this.#resources = null
    this.#uploaded = null
    this.#colors = null
    if (this.#gl.isContextLost()) return null
    try {
      this.#resources = createResources(this.#gl)
    } catch {
      return null
    }
    return this.#resources
  }

  #upload({ buffers }: Resources, { mesh, colors }: PolyFrame): void {
    const gl = this.#gl
    if (this.#uploaded?.mesh !== mesh) {
      const data = { position: mesh.positions, normal: mesh.normals, center: mesh.centers, core: mesh.cores } as const
      for (const name of ['position', 'normal', 'center', 'core'] as const) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name])
        gl.bufferData(gl.ARRAY_BUFFER, data[name], gl.STATIC_DRAW)
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.index)
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW)
      this.#uploaded = { mesh, indexCount: mesh.indices.length }
      this.#colors = null
    }
    if (this.#colors !== colors) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.color)
      gl.bufferData(gl.ARRAY_BUFFER, colors, gl.DYNAMIC_DRAW)
      this.#colors = colors
    }
  }
}
