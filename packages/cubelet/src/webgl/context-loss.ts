const restorable = new WeakSet<HTMLCanvasElement>()

const keepRestorable = (event: Event) => event.preventDefault()

export function allowContextRestore(canvas: HTMLCanvasElement): void {
  if (restorable.has(canvas)) return
  restorable.add(canvas)
  canvas.addEventListener('webglcontextlost', keepRestorable)
}

export function onContextRestored(canvas: HTMLCanvasElement, callback: () => void): () => void {
  canvas.addEventListener('webglcontextrestored', callback)
  return () => canvas.removeEventListener('webglcontextrestored', callback)
}

export function isContextUsable(gl: WebGL2RenderingContext, program: WebGLProgram): boolean {
  return !gl.isContextLost() && gl.isProgram(program)
}
