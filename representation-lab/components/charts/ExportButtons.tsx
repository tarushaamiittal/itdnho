'use client'

/** Download the SVG chart with the given id as SVG or PNG, with computed colours inlined. */
export function ExportButtons({ svgId, filename, labels }: { svgId: string; filename: string; labels: { svg: string; png: string } }) {
  function serialize(): { text: string; width: number; height: number } | null {
    const svg = document.getElementById(svgId) as SVGSVGElement | null
    if (!svg) return null
    const clone = svg.cloneNode(true) as SVGSVGElement
    const srcEls = svg.querySelectorAll('*')
    clone.querySelectorAll('*').forEach((el, i) => {
      const cs = getComputedStyle(srcEls[i])
      ;(el as SVGElement).setAttribute('style', `fill:${cs.fill};stroke:${cs.stroke};stroke-dasharray:${cs.strokeDasharray};font-size:${cs.fontSize};font-family:${cs.fontFamily};font-weight:${cs.fontWeight}`)
    })
    const vb = svg.viewBox.baseVal
    const bg = getComputedStyle(document.body).backgroundColor
    const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect')
    rect.setAttribute('width', '100%'); rect.setAttribute('height', '100%'); rect.setAttribute('fill', bg)
    clone.insertBefore(rect, clone.firstChild)
    clone.setAttribute('width', String(vb.width)); clone.setAttribute('height', String(vb.height))
    return { text: new XMLSerializer().serializeToString(clone), width: vb.width, height: vb.height }
  }
  function download(href: string, name: string) {
    const a = document.createElement('a')
    a.href = href; a.download = name
    document.body.appendChild(a); a.click(); a.remove()
  }
  function asSvg() {
    const s = serialize(); if (!s) return
    const url = URL.createObjectURL(new Blob([s.text], { type: 'image/svg+xml' }))
    download(url, `${filename}.svg`); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  function asPng() {
    const s = serialize(); if (!s) return
    const img = new Image()
    const scale = 2
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = s.width * scale; canvas.height = s.height * scale
      const ctx = canvas.getContext('2d'); if (!ctx) return
      ctx.scale(scale, scale); ctx.drawImage(img, 0, 0)
      download(canvas.toDataURL('image/png'), `${filename}.png`)
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.text)
  }
  return (
    <div className="row">
      <button type="button" onClick={asSvg}>{labels.svg}</button>
      <button type="button" onClick={asPng}>{labels.png}</button>
    </div>
  )
}
