import { cubeStickering } from '@nexustimer/cubelet/nxn'
import {
  CubeView,
  SPEEDCUBE_CUBIE_STYLE,
  SPEEDCUBE_MATERIAL,
  WebGlCubeRenderer,
  prepareCubeMesh,
  resolveGlPalette
} from '@nexustimer/cubelet/webgl'
import { NEXUS_GL_CUBE_PALETTE } from '@/shared/lib/puzzle/nexusGlCubePalette'

export type SolveCube = { view: CubeView; dispose: () => void }

export async function mountSolveCube(canvas: HTMLCanvasElement, scramble: string, signal: AbortSignal) {
  await prepareCubeMesh(3, SPEEDCUBE_CUBIE_STYLE, signal)
  if (signal.aborted) return null

  const renderer = new WebGlCubeRenderer(() => canvas)
  if (!renderer.prepare()) return null

  const view = new CubeView({
    size: 3,
    canvas,
    renderer,
    palette: resolveGlPalette(document.body, NEXUS_GL_CUBE_PALETTE),
    style: SPEEDCUBE_CUBIE_STYLE,
    material: SPEEDCUBE_MATERIAL,
    tempoScale: 1.6
  })
  view.setStickering(cubeStickering(3, 'full', { lastLayer: 'U' }))
  view.show(scramble)

  const solveCube: SolveCube = {
    view,
    dispose: () => {
      view.dispose()
      renderer.dispose()
    }
  }
  return solveCube
}
