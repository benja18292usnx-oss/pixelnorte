import { readFile, mkdir, writeFile, cp } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = resolve(root, 'dist')
const production = process.env.CF_PAGES_BRANCH === 'main'
const domain = (process.env.PUBLIC_DOMAIN || '').trim().toLowerCase()
const clarity = (process.env.CLARITY_ID || '').trim()
const current = 'https://benja18292usnx-oss.github.io/pixelnorte/'

if (domain && (domain.length > 253 || !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain))) {
  throw Error('PUBLIC_DOMAIN debe contener solo el dominio verificado, sin protocolo ni rutas')
}
if (clarity && !/^[a-z0-9]{5,32}$/i.test(clarity)) {
  throw Error('CLARITY_ID debe contener solamente el ID público del proyecto')
}

const active = production && Boolean(domain)
const canonical = active ? 'https://' + domain + '/' : current
const read = file => readFile(resolve(root, file), 'utf8')
const save = (file, data) => writeFile(resolve(output, file), data, 'utf8')
await mkdir(output, { recursive: true })
for (const folder of ['assets', 'img']) {
  await cp(resolve(root, folder), resolve(output, folder), { recursive: true })
}

let page = await read('index.html')
let headers = await read('_headers')
if (!page.includes('rel="canonical" href="' + current + '"')) {
  throw Error('Revisá la dirección canónica de origen antes de publicar')
}
page = page.replaceAll(current, canonical)
if (!active) {
  page = page.replace('content="index,follow,max-image-preview:large"', 'content="noindex,nofollow"')
  headers += '  X-Robots-Tag: noindex\n'
}
await save('index.html', page)
await save('_headers', headers)
await save('sitemap.xml', (await read('sitemap.xml')).replaceAll(current, canonical))
await save('robots.txt', active ? (await read('robots.txt')).replaceAll(current, canonical) : 'User-agent: *\nDisallow: /\n')

// Solo el dominio de producción mide visitas. Las vistas previas conservan el sitio navegable.
let metrics = ''
if (active) {
  metrics = await read('assets/medicion.js')
  if (clarity) {
    if (!metrics.includes('const clarityId = "";')) throw Error('Revisá la configuración de Clarity')
    metrics = metrics.replace('const clarityId = "";', 'const clarityId = "' + clarity + '";')
  }
  metrics = 'if (location.hostname === ' + JSON.stringify(domain) + ') {\n' + metrics + '}\n'
}
await save('assets/medicion.js', metrics)
console.log(active ? 'Producción: ' + canonical : 'Vista previa sin medición ni indexación')
