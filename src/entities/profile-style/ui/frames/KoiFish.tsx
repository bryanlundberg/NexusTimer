import { useId } from 'react'
import { INK } from '../../lib/contourInk'
import {
  KOI_BACK_FIN,
  KOI_BODY,
  KOI_EYES,
  KOI_FIN_RAYS,
  KOI_FINS,
  KOI_SCALES,
  KOI_SHADE,
  KOI_SHINE,
  KOI_TAIL,
  KOI_TAIL_RAYS
} from '../../lib/contourKoi'
import styles from './KoiFrame.module.css'

interface KoiFishProps {
  base: string
  patch: string
  fin: string
  marks: readonly string[]
}

export function KoiFish({ base, patch, fin, marks }: KoiFishProps) {
  const id = useId()

  return (
    <g strokeLinejoin="round" stroke={INK} strokeWidth=".9">
      <clipPath id={id}>
        <path d={KOI_BODY} />
      </clipPath>
      <g fill={fin}>
        <g className={styles.tail}>
          <path d={KOI_TAIL} />
          <path d={KOI_TAIL_RAYS} fill="none" stroke={patch} strokeWidth=".8" />
        </g>
        {KOI_FINS.map((d) => (
          <path key={d} d={d} />
        ))}
        {KOI_FIN_RAYS.map((d) => (
          <path key={d} d={d} fill="none" stroke={patch} strokeWidth=".7" />
        ))}
      </g>
      <g clipPath={`url(#${id})`} stroke="none">
        <path d={KOI_BODY} fill={base} />
        {marks.map((d) => (
          <path key={d} d={d} fill={patch} />
        ))}
        <path d={KOI_SCALES} fill="none" stroke={INK} strokeWidth=".55" opacity=".42" />
        <path d={KOI_SHADE} fill={INK} opacity=".3" />
        <path d={KOI_SHINE} fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" opacity=".75" />
      </g>
      <path d={KOI_BODY} fill="none" strokeWidth="1.1" />
      <path d={KOI_BACK_FIN} fill={fin} strokeWidth=".7" />
      {KOI_EYES.map(({ x, y, barbel }) => (
        <g key={barbel}>
          <circle cx={x} cy={y} r="1.5" fill="white" strokeWidth=".5" />
          <circle cx={x} cy={y} r=".8" fill="black" stroke="none" />
          <path d={barbel} fill="none" strokeWidth=".9" strokeLinecap="round" />
        </g>
      ))}
    </g>
  )
}
