import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

/**
 * The picture that appears when the shop is shared on WhatsApp, Instagram or
 * anywhere else that reads Open Graph tags.
 *
 * Without one, every share of this shop renders as a blank grey rectangle
 * with a URL under it -- which, for a business whose customers find it
 * through family WhatsApp groups, is the first impression most people get.
 *
 * It is generated once at build time and served as a static file, so this
 * costs nothing per request.
 */
export const alt = 'Shreeji Collection — Laddu Gopal poshak, mukut and shringar'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const logo = await readFile(join(process.cwd(), 'public/images/logo-mark.png'))
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', padding: 28,
          background: 'linear-gradient(135deg, #43062f 0%, #751a56 55%, #5c1043 100%)',
          fontFamily: 'serif',
        }}
      >
        {/* The gold frame holds the content rather than floating over it.
            The renderer behind this is not a browser: an absolutely
            positioned empty box is given no size and simply does not appear,
            so the border has to belong to something with children in it. */}
        <div style={{
          display: 'flex', flexDirection: 'column', width: '100%', height: '100%',
          alignItems: 'center', justifyContent: 'center',
          borderWidth: 2, borderStyle: 'solid', borderColor: '#a07b33',
          borderRadius: 18,
          color: '#fdf7f0',
        }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logoSrc} width={168} height={158} alt="" />

          <div style={{ marginTop: 30, fontSize: 70, letterSpacing: -1, display: 'flex' }}>
            Shreeji Collection
          </div>

          <div style={{
            marginTop: 18, fontSize: 31, color: '#ecd7a4', fontStyle: 'italic', display: 'flex',
          }}>
            Seva bhi · Shraddha bhi · Sundar Shringar bhi
          </div>

          <div style={{
            marginTop: 34, fontSize: 24, letterSpacing: 5, textTransform: 'uppercase',
            color: 'rgba(253,247,240,0.72)', display: 'flex',
          }}>
            Poshak · Mukut · Shringar
          </div>
        </div>
      </div>
    ),
    size,
  )
}
