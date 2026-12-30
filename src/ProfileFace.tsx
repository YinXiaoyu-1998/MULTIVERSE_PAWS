import { useId, type ReactNode } from 'react'
import { cardProfiles } from './cardProfiles'
import type { Card } from './editions'
import type { FrameChoice } from './previewCards'
import { StatRadar, TraitFrame } from './ui'

const axes = ['力量', '体质', '敏捷', '智慧', '魅力'] as const
// Set the portrait into the same metal as the outer rim. Keep all engraving
// away from the name, the plotted values and the two skill inscriptions.
function ProfileInlay() {
  const id = useId()
  const foil = `url(#${id}-foil)`
  return (
    <svg className="profile-inlay" viewBox="0 0 180 184" aria-hidden="true">
      <defs>
        <linearGradient id={id + '-foil'}>
          {['--sp-shade', '--finish', '--sp-light', '--finish', '--sp-shade'].map((tone, i) =>
            <stop key={i} offset={i / 4} stopColor={`var(${tone})`} />)}
        </linearGradient>
        <path id={id + '-glint'} d="M0 -4 1 -1 4 0 1 1 0 4 -1 1 -4 0 -1 -1Z" />
        <g id={id + '-wing'}>
          <path d="M4 1 25 8H66L83 5 90 9V17L73 10H26L4 7Z" fill="var(--sp-enamel)" />
          <path d="M4 0 26 7H66L80 5H85L67 9H25L4 5Z" fill={foil} stroke="var(--sp-outline)" strokeWidth=".8" />
          <path d="M7 8 25 12H43L25 13Z" fill={foil} />
          <path d="M8 14 17 17 8 16ZM8 16 11 26 8 20Z" fill="var(--finish)" />
          <path d="M7 46H30L35 41H46" fill="none" stroke={foil} strokeWidth=".5" opacity=".68" />
          <path d="M31 46 36 41 34 46Z" fill={foil} />
        </g>
      </defs>
      <use href={'#' + id + '-wing'} />
      <use href={'#' + id + '-wing'} transform="translate(180 0) scale(-1 1)" />
      <path d="M77 6 85 4 90 0 95 4 103 6 95 8 90 14 85 8Z" fill={foil} stroke="var(--sp-outline)" strokeWidth=".8" />
      <path d="M90 2 95 6 90 12 85 6Z" fill="var(--sp-enamel)" />
      <use href={'#' + id + '-glint'} x="90" y="6" fill="var(--sp-light)" />
      <g fill="var(--finish)" opacity=".72">
        {[[19, 34], [156, 35], [48, 62], [140, 51], [18, 103], [163, 111]].map(([x, y]) =>
          <use key={x} href={'#' + id + '-glint'} transform={`translate(${x} ${y}) scale(.53)`} />)}
        <path d="M26 36h1v1h-1zM14 52h1v1h-1zM40 56h1v1h-1zM61 52h1v1h-1zM44 75h1v1h-1zM17 97h1v1h-1zM25 108h1v1h-1zM15 134h1v1h-1zM132 58h1v1h-1zM147 40h1v1h-1zM157 63h1v1h-1zM166 101h1v1h-1zM155 106h1v1h-1zM158 134h1v1h-1z" />
      </g>
    </svg>
  )
}

export function ProfileFace({ card, frame, foil, children, showSerial = true, raw = false }: {
  card: Card
  frame?: FrameChoice
  foil?: boolean
  children: ReactNode
  showSerial?: boolean
  raw?: boolean
}) {
  const { values, skills } = cardProfiles[card.id]
  return (
    <TraitFrame rarity={frame?.rarity ?? card.rank} traits={frame?.traits ?? card.traits} foil={foil}>
      <span className="profile-paper">
        <span className="profile-art">{children}</span>
        {!raw && <>
          <ProfileInlay />
          <span className="profile-identity">
            <strong style={{ fontSize: Math.min(8.6, 77 / card.name.length) + 'cqw' }}>{card.name}</strong>
            <span className="profile-origin">{card.pack.name}{showSerial && <><i />NO. {card.serial}</>}</span>
          </span>
          <StatRadar labels={axes} values={values} />
          <span className="profile-abilities">
            <span className="profile-caption">特殊技能</span>
            <span className="profile-skills">
              {skills.map(skill => (
                <span className="profile-skill" data-grade={skill.rank} key={skill.name}
                  role="img" aria-label={`${skill.name}，技能等级 ${skill.rank}`}>
                  <b>{skill.rank}</b><span>{skill.name}</span>
                </span>
              ))}
            </span>
          </span>
        </>}
      </span>
    </TraitFrame>
  )
}
