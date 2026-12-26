import {
  CubeView,
  SPEEDCUBE_CUBIE_STYLE,
  SPEEDCUBE_MATERIAL,
  WebGlCubeRenderer,
  prepareCubeMesh,
  resolveGlPalette,
  type CssCubePalette
} from '@nexustimer/cubelet/webgl'
import { playTurnSound, preloadTurnSound } from '@/shared/lib/turn-sound'

const FACES = ['var(--st-a)', 'var(--st-b)', 'var(--st-c)', 'var(--st-ink)', 'var(--st-d)', 'var(--st-a)']

const STYLE_PALETTE: CssCubePalette = {
  colors: FACES,
  dimColors: FACES,
  ignored: 'var(--st-body-hi)',
  body: 'var(--st-body-lo)'
}

export interface LastTurnCube {
  turn: () => void
  dispose: () => void
}

export async function mountLastTurnCube(
  canvas: HTMLCanvasElement,
  onSolved: () => void,
  signal: AbortSignal
): Promise<LastTurnCube | null> {
  await prepareCubeMesh(3, SPEEDCUBE_CUBIE_STYLE, signal)
  if (signal.aborted) return null

  const renderer = new WebGlCubeRenderer(() => canvas)
  if (!renderer.prepare()) return null

  const view = new CubeView({
    size: 3,
    canvas,
    renderer,
    palette: resolveGlPalette(canvas.parentElement ?? document.body, STYLE_PALETTE),
    style: SPEEDCUBE_CUBIE_STYLE,
    material: SPEEDCUBE_MATERIAL,
    tempoScale: 1.2,
    onTurn: (turn) => {
      playTurnSound(turn)
      onSolved()
    }
  })
  view.show("U'")
  preloadTurnSound()

  const observer = new ResizeObserver(() => view.invalidate())
  observer.observe(canvas)

  return {
    turn: () => view.play('U'),
    dispose: () => {
      observer.disconnect()
      view.dispose()
      renderer.dispose()
    }
  }
}
