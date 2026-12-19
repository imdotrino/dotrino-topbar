/**
 * @dotrino/topbar — la BARRA SUPERIOR estándar del ecosistema Dotrino, en UN
 * solo Web Component. Deja de reimplementar (y desviar) el header en cada app.
 *
 * Empaqueta, en el orden y comportamiento normados (CONVENCIONES §5/§6/§9):
 *   [◀ volver] [marca: icono + nombre]  … <slot acciones> …  [ES|EN] [perfil] [🪙 support]
 * con la **segunda fila de acciones en móvil**, `env(safe-area-inset-*)`, Shadow
 * DOM (sin JS de terceros ni cookies) y estética oscura por defecto tematizable.
 *
 * Reúne las tres piezas compartidas para que la app importe UNA sola cosa:
 *   - `@dotrino/nav`     → chevron de volver + captura del botón físico Android /
 *                          gesto iOS / atrás del navegador (`<dotrino-back>`).
 *   - `@dotrino/support` → moneda de soporte/donación (`<dotrino-support>`).
 *   El botón de perfil va en TODA página, también la portada de un servicio: con
 *   `.identity` el menú lista los perfiles para cambiar; sin ella, solo los enlaces a
 *   profile.dotrino.com. Antes de abrirlo emite `dotrino-profile` (cancelable).
 *
 * Uso vanilla (por CDN va con `+esm`, NO con /src/index.js: los imports desnudos
 * de abajo no resuelven en el navegador; `+esm` los reescribe):
 *   <script type="module" src="https://cdn.jsdelivr.net/npm/@dotrino/topbar@0.5/+esm"></script>
 *   <dotrino-topbar brand="Mi App" icon="/icon.svg"
 *     support-repo="imdotrino/mi-app" profile></dotrino-topbar>
 *
 * Uso Vue 3: `import '@dotrino/topbar'` y usar el tag; los eventos son nativos.
 *
 * Atributos:
 *   brand            nombre de la marca (texto a la derecha del icono)
 *   icon             URL del icono de marca (p. ej. /icon.svg)
 *   brand-href       destino al pulsar la marca (default "./")
 *   lang             'es' | 'en' | 'auto' (default 'auto'); persiste y refleja
 *   home             fallback de "volver" si no hay historial (default dotrino.com)
 *   no-back          oculta el chevron de volver
 *   no-lang          oculta el toggle de idioma (apps de un solo idioma)
 *   theme            muestra el sol/luna: elige claro u oscuro con @dotrino/theme (la app
 *                    tiene que importar `@dotrino/theme/theme.css`). Al conectarse aplica
 *                    lo que el usuario eligió antes.
 *   profile          muestra el botón de perfil (§6.1)
 *   profile-href     a dónde lleva «Abrir mi perfil» (por defecto profile.dotrino.com).
 *                    Para apps cuyo perfil NO vive ahí — p. ej. una extensión, con su
 *                    identidad en el service worker.
 *   profile-new-href   ídem para «Crear perfil»
 *   profile-adopt-href ídem para «Adoptar un perfil»
 *   profile-login-href ídem para «Iniciar sesión» (entrar con usuario y contraseña)
 *   profile-target   `_blank` para que esas tres abran en otra pestaña. Lo necesita quien
 *                    vive en una ventana de la que no se puede salir (el popup de una
 *                    extensión) o quien no quiere perder la pantalla en la que está.
 *   avatar           data-URI del avatar del perfil activo (si falta: silueta o,
 *                    si se pasó `identity`, el identicon derivado del perfil activo)
 *   support-href     URL de support (default https://ko-fi.com/dotrino)
 *   support-repo     repo para el botón "reportar" del support
 *   support-discord  invitación de Discord del support
 *   support-contact  si está, pasa `contact` a <dotrino-support>
 *   support-no-bubble  si está, la moneda no enseña sola su burbuja la primera vez
 *   support-no-count   si está, la moneda no cuenta la apertura en el store compartido
 *   support-share-url / support-share-text / support-app / support-x-handle
 *                    se propagan tal cual a la moneda, para las apps que enchufan
 *                    su propio enlace al compartir (p. ej. el de invitación de los
 *                    referidos, §12.3). La moneda vive en NUESTRO shadow DOM y la
 *                    recreamos en cada render: sin este passthrough la app no
 *                    tiene forma de llegar a ella.
 *   no-support       oculta la moneda de support
 *   no-net           oculta el botón de estadísticas de red
 *
 * Red. El botón de RED aparece solo cuando la página tiene un cliente del transporte
 * conectado (`@dotrino/proxy-client` ≥ 0.28.0 se apunta en un registro de la página) y abre
 * un modal con cada conexión, cuánto entró y salió y por dónde: proxy, WebRTC directo o
 * WebRTC por TURN. La app no cablea nada.
 *
 * Perfil (§6.1). Propiedades JS:
 *   .identity     instancia de @dotrino/identity (Identity.connect())
 *   .reputation   instancia de @dotrino/reputation (createVaultReputation(id))
 *   .profileTheme objeto de CSS vars --ccp-* para tematizar el modal (opcional)
 * El botón de perfil LLEVA a profile.dotrino.com (no abre modal: se quitó porque duplicaba
 * esa página) — o a donde diga `profile-href`. Al pasar el ratón —o al tocarlo en móvil— ofrece cambiar de perfil.
 * (antes: openMyProfile({ editable }) abría un modal editable para el onboarding
 * "ponte un apodo"). Si NO se setea identity, el menú sale sin la lista de perfiles (solo
 * los enlaces); la app que quiera otra cosa cancela 'dotrino-profile' con preventDefault.
 *
 * Eventos (bubbles, composed):
 *   dotrino-lang          { lang }  al cambiar de idioma
 *   dotrino-profile       al pulsar el botón (cancelable: preventDefault para que
 *                         la app maneje el perfil en vez del modal propio del topbar)
 *   dotrino-profile-name  { pubkey, name }  al guardar el nombre en el modal
 *   dotrino-profile-close  al cerrar el modal
 *
 * PERSONALIZACIÓN por app (todo opcional, para que cada app tenga su variación):
 *   - **Slots con nombre**:
 *       <span slot="brand">…</span>  → reemplaza icono+nombre por tu marca a medida
 *                                       (logo inline, badges, lo que sea).
 *       (slot por defecto)           → tus botones de acción, al medio.
 *       <button slot="end">…</button>→ controles extra en el cluster derecho
 *                                       (p. ej. <dotrino-install>), antes de idioma.
 *       <button slot="trailing">…</button>→ al FINAL de todo (después de la moneda
 *                                       de support), p. ej. la hamburguesa de menú móvil.
 *   - **CSS `::part()`** para reestilar cualquier pieza desde el CSS de la app:
 *       dotrino-topbar::part(bar) { … }      part(brand) part(brand-name)
 *       part(actions) part(lang) part(lang-btn) part(profile) part(coin) part(back)
 *   - **Variables de tema** en el host (con default oscuro):
 *       --dotrino-topbar-bg / -border / -text / -muted / -accent / -pad / -gap / -font
 *   - Los elementos que pasás por slot viven en el light DOM → los estiliza tu
 *     propio CSS directamente (sin `::part`).
 */
import { createBackNav, getBackNav } from '@dotrino/nav' // registra <dotrino-back> + controlador
import '@dotrino/support'
// El topbar YA NO abre un modal de perfil (se quitó: duplicaba profile.dotrino.com). Una
// app que quiera mostrar la tarjeta de OTRA persona importa `@dotrino/profile` ella misma.
import { avatarDataUri } from '@dotrino/identity/avatar' // identicon del perfil activo (subpath barato: no arrastra core.js)
import { keyLabel } from '@dotrino/identity/keyid' // el ID de un aparato (AB12-CD34) para el informe de red
// El sol/luna (atributo `theme`): elige claro u oscuro con la pieza del tema, nunca con un
// data-theme propio. Va en `dependencies` y no en `peerDependencies` porque no guarda estado
// en el módulo (lo suyo es `data-theme` y localStorage): dos copias hacen lo mismo.
import { setTheme, applyTheme, resolvedTheme } from '@dotrino/theme'

/** Tu perfil vive en una sola página del ecosistema; el topbar solo te lleva. */
const PROFILE_URL = 'https://profile.dotrino.com/'
/** Dónde se crea un perfil: una página común a todo el ecosistema (no un botón al vuelo). */
const CREATE_URL = 'https://profile.dotrino.com/create'
/**
 * ADOPTAR UN PERFIL: leer una invitación y traer aquí una cuenta que YA existe.
 *
 * Es la otra mitad de «crear perfil» —de dónde sale la cuenta que vas a usar— y va en
 * este menú porque es lo ÚNICO que está en todas las apps. La pantalla de emparejar de la
 * bóveda tiene sus propias condiciones: en un aparato que ya vive en una bóveda no se
 * ofrece, y entonces no quedaba NINGUNA forma de leer un QR. En un navegador todavía
 * puedes escribir la dirección; en la app de Dotrino no hay barra de direcciones.
 *
 * `/d` no tiene ninguna condición y atiende cualquier invitación —entrar en una bóveda,
 * entregarle esta cuenta o estrenar una—, porque el modo lo trae el propio QR.
 */
const ADOPT_URL = 'https://vault.dotrino.com/d'
/**
 * ENTRAR CON USUARIO Y CONTRASEÑA (`dotrino-passmanager/docs/temporary-access.md` §3.4).
 *
 * Es la puerta del equipo prestado: un aparato de tu cuenta cuya llave vive en tu bóveda y
 * se abre con una contraseña. Va en ESTE menú porque es el único sitio que está en todas
 * las apps — quien llega a un equipo que no es suyo abre la que sea y entra desde ahí.
 */
const LOGIN_URL = 'https://profile.dotrino.com/login'
// Donde se enlaza este aparato a la bóveda (o se vuelve a enlazar si lo rechazó).
const VAULT_URL = 'https://profile.dotrino.com/vault'

/**
 * Escape mínimo para el HTML que arma el menú.
 *
 * @param {unknown} v
 * @returns {string}
 */
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => (
  /** @type {Record<string, string>} */ ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]))

const T = {
  es: {
    profile: 'Mi perfil', back: 'Volver', profiles: 'Tus perfiles', newProfile: 'Crear perfil',
    adoptProfile: 'Adoptar un perfil', openProfile: 'Abrir mi perfil', unnamedProfile: 'Perfil sin nombre',
    login: 'Iniciar sesión', logout: 'Salir', onlyHere: 'solo en esta pestaña', waiting: 'Tiene mensajes sin leer', waitingOther: 'otra cuenta tiene mensajes sin leer',
    theme: { toLight: 'Tema claro', toDark: 'Tema oscuro' },
    net: {
      button: 'Estadísticas de red', title: 'Estadísticas de red', close: 'Cerrar', copy: 'Copiar', copied: 'Copiado',
      connected: 'Conectado', disconnected: 'Desconectado', server: 'Proxy',
      received: 'Recibido', sent: 'Enviado', msgs: 'mensajes', since: 'Desde',
      allProxy: 'Todo lo que pasó por el proxy', connections: 'Conexiones',
      none: 'Todavía no hay conexiones con otros aparatos.',
      noAnswer: 'Sin respuesta', unknownSenders: 'Remitentes sin identificar',
      note: 'Bytes del contenido, sin las cabeceras de la red.',
      route: {
        proxy: 'Proxy', connecting: 'Proxy · negociando WebRTC', failed: 'Proxy · WebRTC no salió',
        direct: 'WebRTC directo', turn: 'WebRTC por TURN', webrtc: 'WebRTC'
      },
      path: { proxy: 'proxy', direct: 'directo', turn: 'TURN', webrtc: 'WebRTC' }
    },
    backup: {
      synced: 'Respaldado en tu bóveda',
      saving: 'Copiando a tu bóveda…',
      syncing: 'Sincronizando con tu bóveda…',
      local: 'Solo en este navegador',
      localDetail: 'Este perfil no está enlazado a una bóveda: si borras los datos del navegador, se pierden.',
      rejected: 'Este aparato ya no puede guardar en tu bóveda',
      rejectedDetail: 'Lo que hagas aquí no se respalda. Vuelve a enlazarlo para no perderlo.',
      expiredDetail: 'Su permiso para guardar en tu bóveda caducó.',
      noPermission: 'Tu bóveda no le da permiso a este aparato',
      noPermissionDetail: 'Este aparato está enlazado, pero le falta el permiso que necesita. Dáselo en los aparatos de tu bóveda.',
      revoked: 'Este aparato ya no pertenece a la cuenta',
      error: 'No se pudo copiar a tu bóveda',
      pending: (/** @type {number} */ n) => n === 1 ? '1 cambio sin respaldar' : `${n} cambios sin respaldar`,
      last: 'Última copia: ',
      relink: 'Volver a enlazar',
      link: 'Enlazar a mi bóveda',
      retry: 'Reintentar',
      asleep: 'Tu bóveda está dormida',
      asleepDetail: 'Se copia cuando despierte. Pasado un día sin respaldar, se despierta sola.',
      syncNow: 'Sincronizar ahora'
    }
  },
  en: {
    profile: 'My profile', back: 'Back', profiles: 'Your profiles', newProfile: 'Create profile',
    adoptProfile: 'Adopt a profile', openProfile: 'Open my profile', unnamedProfile: 'Unnamed profile',
    login: 'Sign in', logout: 'Sign out', onlyHere: 'this tab only', waiting: 'Has unread messages', waitingOther: 'another account has unread messages',
    theme: { toLight: 'Light theme', toDark: 'Dark theme' },
    net: {
      button: 'Network stats', title: 'Network stats', close: 'Close', copy: 'Copy', copied: 'Copied',
      connected: 'Connected', disconnected: 'Disconnected', server: 'Proxy',
      received: 'Received', sent: 'Sent', msgs: 'messages', since: 'Since',
      allProxy: 'Everything that went through the proxy', connections: 'Connections',
      none: 'No connections with other devices yet.',
      noAnswer: 'No answer', unknownSenders: 'Unidentified senders',
      note: 'Content bytes, without network headers.',
      route: {
        proxy: 'Proxy', connecting: 'Proxy · negotiating WebRTC', failed: 'Proxy · WebRTC failed',
        direct: 'Direct WebRTC', turn: 'WebRTC via TURN', webrtc: 'WebRTC'
      },
      path: { proxy: 'proxy', direct: 'direct', turn: 'TURN', webrtc: 'WebRTC' }
    },
    backup: {
      synced: 'Backed up in your vault',
      saving: 'Copying to your vault…',
      syncing: 'Syncing with your vault…',
      local: 'Only in this browser',
      localDetail: 'This profile is not linked to a vault: if you clear the browser data, it is lost.',
      rejected: 'This device can no longer save to your vault',
      rejectedDetail: 'What you do here is not backed up. Link it again so you do not lose it.',
      expiredDetail: 'Its permission to save to your vault expired.',
      noPermission: 'Your vault does not give this device permission',
      noPermissionDetail: 'This device is linked, but it lacks the permission it needs. Give it that permission in your vault devices.',
      revoked: 'This device no longer belongs to the account',
      error: 'Could not copy to your vault',
      pending: (/** @type {number} */ n) => n === 1 ? '1 change not backed up' : `${n} changes not backed up`,
      last: 'Last copy: ',
      relink: 'Link again',
      link: 'Link to my vault',
      retry: 'Try again',
      asleep: 'Your vault is asleep',
      asleepDetail: 'It is copied when it wakes up. After a day without a backup, it is woken up.',
      syncNow: 'Sync now'
    }
  }
}

/**
 * EL ESTADO DEL RESPALDO, EN UNA PALABRA. Sale de `store.vault` (@dotrino/store ≥ 0.11):
 *
 *   ok       respaldado y sin nada pendiente
 *   busy     sincronizando, o con cambios que todavía están subiendo
 *   local    sin bóveda enlazada: es un estado normal, no un error (se ve gris)
 *   bad      la bóveda rechaza a este aparato, lo echaron, o el respaldo falla
 *
 * Existe por el 2026-09-28: un navegador pasó 12 días sin respaldar nada porque la bóveda
 * lo rechazaba (`unauthorized: expired`), y el único sitio donde se veía era una tarjeta
 * dentro de los ajustes de una app. Se perdieron facturas. Un fallo así tiene que verse
 * en TODAS las apps, sin entrar a buscarlo.
 */
/**
 * Lo que dice `store.vault` del respaldo (@dotrino/store).
 *
 * @typedef {object} BackupStatus
 * @property {string} [state]      'off' | 'error' | 'waiting' | 'syncing' | 'synced'
 * @property {string} [reason]     con `off`: 'not-paired' | 'revoked' | …
 * @property {number} [pending]    cambios que todavía no subieron
 * @property {number} [lastSyncAt]
 * @property {{ code?: string, reason?: string }} [error]
 */
/**
 * El almacén que la app le pasa al topbar (@dotrino/store ≥ 0.11).
 *
 * @typedef {object} TopbarStore
 * @property {BackupStatus} vault
 * @property {(ev: 'vault', fn: () => void) => () => void} [on]
 * @property {() => Promise<unknown>} vaultSync
 */
/**
 * Lo que el topbar usa de la identidad (@dotrino/identity). Todo es opcional a propósito:
 * una página sin bóveda no pasa nada, y una identidad vieja puede no tener algún método.
 *
 * @typedef {object} TopbarIdentity
 * @property {{ publickey?: string } | null} [me]
 * @property {() => Promise<{ avatar?: string | null } | null>} [getMe]
 * @property {() => Promise<{ pubkey?: string } | null>} [currentProfile]
 * @property {() => Promise<TopbarProfile[]>} [listProfiles]
 * @property {(id: string | null) => Promise<unknown>} switchProfile
 * @property {() => Promise<unknown>} [logoutLogin]
 */
/**
 * @typedef {object} TopbarProfile
 * @property {string} id
 * @property {string} [pubkey]
 * @property {string} [name]
 * @property {string | null} [avatar]
 * @property {boolean} [current]
 * @property {{ address: string, volatile?: boolean }} [login]
 */
/**
 * Las cifras de un cliente del transporte (`client.stats()` de @dotrino/proxy-client).
 *
 * @typedef {Record<string, number>} PathBytes   bytes por camino: proxy, direct, turn, webrtc
 * @typedef {{ pubkey?: string, token?: string, route: string, bytesIn: PathBytes, bytesOut: PathBytes, msgsIn: number, msgsOut: number }} NetPeer
 * @typedef {object} NetStats
 * @property {string} url
 * @property {number} since
 * @property {string} [app]
 * @property {string} [node]
 * @property {boolean} connected
 * @property {{ bytesIn: number, bytesOut: number, framesIn?: number, framesOut?: number }} proxy
 * @property {NetPeer[]} peers
 * @property {undefined} [error]
 *
 * @typedef {{ error: string, url?: string }} NetError   un cliente que no pudo dar sus cifras
 */

/**
 * @param {BackupStatus | null | undefined} s
 * @returns {'ok' | 'busy' | 'local' | 'bad' | null}
 */
function backupLevel (s) {
  if (!s || typeof s !== 'object') return null
  if (s.state === 'off') {
    if (s.reason === 'not-paired') return 'local'
    if (s.reason === 'revoked') return 'bad'
    return null // sin identidad o almacén cerrado: no hay nada que decir
  }
  if (s.state === 'error') return 'bad'
  // Dormida (la Nube, que no se despierta por cada cambio): pendiente, no un fallo.
  if (s.state === 'waiting') return 'busy'
  if (s.state === 'syncing' || (s.pending ?? 0) > 0) return 'busy'
  if (s.state === 'synced') return 'ok'
  return null
}

/** «Rechazado» es distinto de «no contesta»: uno se arregla enlazando, el otro esperando. */
/** @param {BackupStatus | null | undefined} s */
const isRejected = (s) => s?.state === 'error' && s.error?.code === 'unauthorized'
/**
 * Enlazado, pero sin el PERMISO que hace falta (p. ej. el gestor sin `passwords`). Es un
 * rechazo que NO se arregla volviendo a enlazar: se arregla dándole el permiso en la
 * bóveda. Por eso tiene su propio texto y no enseña «Volver a enlazar».
 * @param {BackupStatus | null | undefined} s
 */
const lacksPermission = (s) => isRejected(s) && s?.error?.reason === 'no-permission'

/**
 * LOS CLIENTES DEL TRANSPORTE DE ESTA PÁGINA. Los apunta `@dotrino/proxy-client` (≥ 0.28.0)
 * en `globalThis` con este Symbol.for, y avisa con el evento `dotrino-transports`. El topbar
 * no importa el pilar: lo lee de ahí, así que vale para cualquier copia que lleve la app.
 */
const TRANSPORTS = Symbol.for('dotrino.transports')
/** @returns {{ stats (): Promise<NetStats>, url?: string }[]} */
const transports = () => {
  const r = /** @type {Iterable<any> | undefined} */ (/** @type {Record<symbol, unknown>} */ (/** @type {unknown} */ (globalThis))[TRANSPORTS])
  return r ? [...r].filter((c) => c && typeof c.stats === 'function') : []
}

/**
 * 1536 → «1,5 KB».
 *
 * @param {number} n
 * @param {string} lang
 * @returns {string}
 */
function fmtBytes (n, lang) {
  const loc = lang === 'en' ? 'en-US' : 'es-EC'
  const u = ['B', 'KB', 'MB', 'GB']
  let i = 0
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++ }
  return `${n.toLocaleString(loc, { maximumFractionDigits: i ? 1 : 0 })} ${u[i]}`
}

/** @param {PathBytes | null | undefined} o */
const sum = (o) => (o ? Object.values(o).reduce((a, b) => a + (b || 0), 0) : 0)

/** Bytes para el informe de texto: `B`, `KB` con un decimal, `MB` con dos (igual que en dotrino-native). */
/** @param {number} n */
const rBytes = (n) => (n < 1024 ? `${n} B` : n < 1024 * 1024 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1024 / 1024).toFixed(2)} MB`)
/** @param {PathBytes | null | undefined} o */
const rPaths = (o) => {
  const parts = ['proxy', 'direct', 'turn', 'webrtc'].filter((k) => (o?.[k] || 0) > 0).map((k) => `${k} ${rBytes(/** @type {PathBytes} */ (o)[k])}`)
  return parts.length ? parts.join(', ') : '0 B'
}
/**
 * Los que contestaron algo (`talking`) y los que solo recibieron (`silent`, resumidos): a un
 * aparato apagado al que se le mandó un ping no se le llama conexión.
 *
 * @param {NetPeer[]} peers
 * @returns {{ talking: NetPeer[], silent: { count: number, bytesOut: number, msgsOut: number }, unknown: { count: number, bytesIn: number, msgsIn: number } }}
 */
export function splitPeers (peers) {
  /** @param {PathBytes | null | undefined} o */
  const total = (o) => ['proxy', 'direct', 'turn', 'webrtc'].reduce((n, k) => n + (o?.[k] || 0), 0)
  const talking = []
  const silent = { count: 0, bytesOut: 0, msgsOut: 0 }
  // `unknown`: alguien que nos escribió, a quien nunca contestamos y de quien no sabemos la
  // llave (otro aparato sondeando qué máquinas están encendidas). Tampoco es una conexión.
  const unknown = { count: 0, bytesIn: 0, msgsIn: 0 }
  for (const p of peers) {
    if (!((p.msgsIn || 0) > 0)) { silent.count++; silent.bytesOut += total(p.bytesOut); silent.msgsOut += p.msgsOut || 0 } else if (!p.pubkey && !((p.msgsOut || 0) > 0)) { unknown.count++; unknown.bytesIn += total(p.bytesIn); unknown.msgsIn += p.msgsIn || 0 } else talking.push(p)
  }
  return { talking, silent, unknown }
}
/**
 * Las estadísticas como texto: las mismas líneas en la web, Android e iOS (`NetworkStats.report`).
 *
 * @param {(NetStats | NetError)[]} list
 * @returns {Promise<string>}
 */
export async function netReport (list) {
  let out = `Dotrino network stats · ${new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')}\n`
  if (!list.length) out += '(no transports)\n'
  for (const entry of list) {
    if (entry.error) { out += `Proxy ${entry.url} | error: ${entry.error}\n`; continue }
    const s = /** @type {NetStats} */ (entry)
    const hhmm = new Date(s.since).toTimeString().slice(0, 8)
    out += `Proxy ${s.url}${s.app ? ` | app=${s.app}` : ''}${s.node ? ` | node=${s.node}` : ''} | ${s.connected ? 'connected' : 'disconnected'} | since ${hhmm}\n`
    out += `  proxy total: in ${rBytes(s.proxy.bytesIn)} / out ${rBytes(s.proxy.bytesOut)} (frames ${s.proxy.framesIn ?? '?'}/${s.proxy.framesOut ?? '?'})\n`
    // QUIÉN CONTESTÓ Y QUIÉN NO. Un sondeo (un ping a cada aparato del acta para ver cuál está
    // encendido) deja una entrada por destinatario aunque nadie responda, y doce líneas se leían
    // como doce conexiones. Se listan los que hablaron; los demás van en una sola línea.
    const { talking, silent, unknown } = splitPeers(s.peers)
    out += `  peers: ${talking.length}\n`
    for (const p of talking) {
      // El aparato por su ID (AB12-CD34, el que enseña la bóveda), nunca un trozo del JWK; el token
      // entero (dueño, 2026-10-07: recortarlo no gana nada).
      const who = p.pubkey ? await keyLabel(p.pubkey).catch(() => '?') : '?'
      const tok = p.token ? ` (token ${p.token})` : ''
      out += `  - ${who}${tok} | route=${p.route} | in: ${rPaths(p.bytesIn)} | out: ${rPaths(p.bytesOut)} | ${(p.msgsIn || 0) + (p.msgsOut || 0)} msgs\n`
    }
    if (silent.count) out += `  no answer: ${silent.count} (out ${rBytes(silent.bytesOut)}, ${silent.msgsOut} msgs)\n`
    if (unknown.count) out += `  unknown senders: ${unknown.count} (in ${rBytes(unknown.bytesIn)}, ${unknown.msgsIn} msgs)\n`
  }
  return out
}
/** @param {unknown} k */
const shortKey = (k) => { const v = String(k || ''); return v.length > 14 ? `${v.slice(0, 6)}…${v.slice(-6)}` : v }

const NET_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M7 4v14" /><path d="M3.5 14.5 7 18l3.5-3.5" /><path d="M17 20V6" /><path d="M13.5 9.5 17 6l3.5 3.5" /></svg>`

/* Sincronizar: dos flechas en círculo. Gira mientras sincroniza. */
const SYNC_SVG = `<svg class="sync-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8" /><path d="M4 3v5h5" /><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16" /><path d="M20 21v-5h-5" /></svg>`

/* Sol y luna: el icono enseña A DÓNDE lleva el botón (en oscuro, el sol). */
const SUN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></svg>`
const MOON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>`
const PROFILE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  <circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" /></svg>`

class DotrinoTopbar extends HTMLElement {
  static get observedAttributes () { return ['brand', 'icon', 'brand-href', 'lang', 'avatar', 'profile', 'profile-href', 'profile-new-href', 'profile-adopt-href', 'profile-login-href', 'profile-vault-href', 'profile-target', 'support-share-url', 'support-share-text', 'support-app', 'support-x-handle'] }

  constructor () {
    super()
    this.attachShadow({ mode: 'open' })
    /** @type {'es' | 'en'} */
    this._lang = 'es'
    // Estado que se va llenando (tipos solamente: estas líneas no asignan nada).
    /** @type {TopbarIdentity | null | undefined} */
    this._identity // eslint-disable-line no-unused-expressions
    /** @type {unknown} */
    this._reputation // eslint-disable-line no-unused-expressions
    /** @type {unknown} */
    this._provider // eslint-disable-line no-unused-expressions
    /** @type {TopbarStore | null | undefined} */
    this._store // eslint-disable-line no-unused-expressions
    /** @type {(() => void) | null | undefined} */
    this._offStore // eslint-disable-line no-unused-expressions
    /** @type {unknown} */
    this._profileTheme // eslint-disable-line no-unused-expressions
    /** @type {boolean | undefined} */
    this._avatarAuto // eslint-disable-line no-unused-expressions
    /** @type {(() => void) | null | undefined} */
    this._onScheme // eslint-disable-line no-unused-expressions
    /** @type {(() => void) | null | undefined} */
    this._onTransports // eslint-disable-line no-unused-expressions
    /** @type {((e: MouseEvent) => void) | null | undefined} */
    this._outsideListener // eslint-disable-line no-unused-expressions
    /** @type {boolean | undefined} */
    this._netOpen // eslint-disable-line no-unused-expressions
    /** @type {ReturnType<typeof setInterval> | null | undefined} */
    this._netTimer // eslint-disable-line no-unused-expressions
    /** @type {(NetStats | NetError)[] | undefined} */
    this._netLast // eslint-disable-line no-unused-expressions
  }

  /** El shadow root, que se crea en el constructor. */
  get _root () { return /** @type {ShadowRoot} */ (this.shadowRoot) }

  /**
   * Un elemento del shadow DOM, o null.
   *
   * @param {string} sel
   * @returns {HTMLElement | null}
   */
  _el (sel) { return /** @type {HTMLElement | null} */ (this.shadowRoot?.querySelector(sel) ?? null) }

  /**
   * Un botón del shadow DOM, o null.
   *
   * @param {string} sel
   * @returns {HTMLButtonElement | null}
   */
  _btn (sel) { return /** @type {HTMLButtonElement | null} */ (this.shadowRoot?.querySelector(sel) ?? null) }

  connectedCallback () {
    this._lang = this._resolveLang()
    document.documentElement.lang = this._lang
    // Instala el controlador de "volver" (si la app no lo hizo ya). Sin esto,
    // <dotrino-back> cae a un heurístico débil (history.length) que NO lleva a
    // dotrino.com cuando no hay página anterior. El controlador decide por
    // referrer: sin página previa real → va a `home`.
    if (!this.hasAttribute('no-back') && !getBackNav()) {
      try { createBackNav({ home: this.getAttribute('home') || 'https://dotrino.com' }) } catch (_) {}
    }
    // Lo que el usuario eligió de tema se aplica ANTES de pintar, y el icono sigue al
    // sistema cuando no eligió nada.
    if (this.hasAttribute('theme')) {
      try { applyTheme() } catch (_) {}
      if (!this._onScheme && typeof matchMedia === 'function') {
        this._onScheme = () => this._paintThemeButton()
        matchMedia('(prefers-color-scheme: dark)').addEventListener('change', this._onScheme)
      }
    }
    this.render()
    if (this._identity) this._refreshButtonAvatar()
    if (!this._onTransports && typeof globalThis.addEventListener === 'function') {
      this._onTransports = () => this._paintNetButton()
      globalThis.addEventListener('dotrino-transports', this._onTransports)
    }
  }

  /** El sol en oscuro, la luna en claro: el icono dice a dónde lleva. */
  _paintThemeButton () {
    const b = this._btn('.theme')
    if (!b) return
    const dark = resolvedTheme() === 'dark'
    const t = T[this._lang] || T.es
    b.innerHTML = dark ? SUN_SVG : MOON_SVG
    b.title = dark ? t.theme.toLight : t.theme.toDark
    b.setAttribute('aria-label', b.title)
  }

  disconnectedCallback () {
    if (this._onScheme && typeof matchMedia === 'function') {
      matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', this._onScheme)
      this._onScheme = null
    }
    this._closeMenu()
    this._closeNet()
    if (this._onTransports) { globalThis.removeEventListener('dotrino-transports', this._onTransports); this._onTransports = null }
    if (this._outsideListener) { document.removeEventListener('click', this._outsideListener); this._outsideListener = null }
  }

  /**
   * @param {string} name
   * @param {string | null} oldV
   * @param {string | null} newV
   */
  attributeChangedCallback (name, oldV, newV) {
    // `lang` hay que RE-RESOLVERLO: antes solo se leía en connectedCallback, así
    // que un cambio de atributo posterior al montaje re-renderizaba con el idioma
    // viejo (this._lang) y el atributo no servía de nada salvo en el mount.
    if (name === 'lang' && oldV !== newV) {
      const l = this._resolveLang()
      if (l !== this._lang) { this.setLang(l); return }   // setLang ya renderiza y avisa
    }
    if (this._root.childElementCount) this.render()
  }

  /* ----- Perfil "Mi perfil": el topbar es DUEÑO del modal (§6.1) -----
   * La app le pasa su `identity` y `reputation` (los pilares que ya maneja) por
   * propiedad JS; el topbar crea el provider, deriva pubkey/nombre/avatar y abre
   * <dotrino-profile modal mode="self"> él mismo. Así la app NO fija la versión de
   * @dotrino/profile: viaja dentro de @dotrino/topbar. Si la app NO setea identity,
   * el botón solo emite `dotrino-profile` (comportamiento clásico) y la app decide. */
  get identity () { return this._identity || null }
  /** @param {TopbarIdentity | null | undefined} v */
  set identity (v) {
    v = v || null
    if (v === this._identity) return // evita re-render redundante (la app re-setea el mismo objeto)
    this._identity = v; this._provider = null
    if (this.shadowRoot) { this._refreshButtonAvatar(); if (this._waiting?.size) this._paintWaiting() }
  }
  get reputation () { return this._reputation || null }
  /** @param {unknown} v */
  set reputation (v) { v = v || null; if (v === this._reputation) return; this._reputation = v; this._provider = null }

  /**
   * El ALMACÉN de la app (`@dotrino/store`, ya conectado). Con él, el botón de perfil lleva
   * un punto con el estado del respaldo en la bóveda y el menú dice qué pasa y cómo
   * arreglarlo. Sin él no se pinta nada: el topbar no abre el almacén por su cuenta.
   */
  get store () { return this._store || null }
  /** @param {TopbarStore | null | undefined} v */
  set store (v) {
    v = v || null
    if (v === this._store) return
    this._offStore?.(); this._offStore = null
    this._store = v
    if (v && typeof v.on === 'function') this._offStore = v.on('vault', () => this._paintBackup())
    this._paintBackup()
  }

  /**
   * LAS CUENTAS CON ALGO SIN LEER (dueño, 2026-12-11), por el id que da `listProfiles()`. Cada una
   * lleva un círculo en el menú, y el avatar lleva otro si es de una cuenta que no es la abierta: lo
   * de la abierta ya se ve en la app. Qué cuenta tiene algo lo sabe la app; la barra solo lo enseña.
   */
  get waiting () { return [...(this._waiting || [])] }
  /** @param {Iterable<string> | null | undefined} v */
  set waiting (v) {
    const next = new Set(v || [])
    const now = this._waiting || new Set()
    if (next.size === now.size && [...next].every((id) => now.has(id))) return
    this._waiting = next
    this._paintWaiting()
  }

  async _paintWaiting () {
    const waiting = this._waiting || new Set()
    const root = this._root
    if (!root) return
    root.querySelectorAll('.prof-menu [data-profile]').forEach((row) => {
      const dot = /** @type {HTMLElement | null} */ (row.querySelector('.wait-dot'))
      if (dot) dot.hidden = !waiting.has(row.getAttribute('data-profile') || '')
    })
    let other = false
    if (waiting.size && typeof this._identity?.listProfiles === 'function') {
      // Solo cuentas que este navegador tiene: una que ya se quitó no deja el círculo puesto.
      try { other = (await this._identity.listProfiles()).some((p) => !p.current && waiting.has(p.id)) } catch (e) { console.warn('[dotrino-topbar] profiles:', e) }
    }
    if (waiting !== (this._waiting || waiting)) return   // cambió mientras se leían los perfiles
    const dot = /** @type {HTMLElement | null} */ (this._root.querySelector('.profile-wrap > .wait-dot'))
    if (dot) dot.hidden = !other
    this._waitingOther = other
    this._paintBackup()
  }

  /** @returns {BackupStatus | null} */
  get _backup () {
    try { return this._store ? this._store.vault : null } catch (_) { return null }
  }

  /** Pinta el punto del botón y, si el menú está abierto, su fila de estado. */
  _paintBackup () {
    const root = this.shadowRoot
    if (!root) return
    const s = this._backup
    const level = backupLevel(s)
    const t = T[this._lang] || T.es
    const dot = /** @type {HTMLElement | null} */ (root.querySelector('.backup-dot'))
    if (dot) {
      dot.hidden = !level
      dot.className = `backup-dot ${level || ''}`
      dot.setAttribute('data-backup', level || '')
    }
    const btn = root.querySelector('.profile')
    if (btn) {
      const label = [t.profile, level ? this._backupTitle(s, t) : '', this._waitingOther ? t.waitingOther : ''].filter(Boolean).join(' · ')
      btn.setAttribute('title', label); btn.setAttribute('aria-label', label)
    }
    const row = root.querySelector('.prof-menu .backup')
    if (row) row.outerHTML = this._backupRow(t)
    this._wireBackupRow()
  }

  /**
   * @param {BackupStatus | null} s
   * @param {typeof T.es} t
   * @returns {string}
   */
  _backupTitle (s, t) {
    const b = t.backup
    const level = backupLevel(s)
    if (level === 'ok') return b.synced
    if (level === 'local') return b.local
    if (s?.state === 'waiting') return b.asleep
    if (level === 'busy') return s?.state === 'syncing' ? b.syncing : b.saving
    if (s?.state === 'off' && s.reason === 'revoked') return b.revoked
    if (lacksPermission(s)) return b.noPermission
    if (isRejected(s)) return b.rejected
    return b.error
  }

  /** La fila de arriba del menú: estado, detalle y la única acción que lo arregla. */
  /**
   * @param {typeof T.es} t
   * @returns {string}
   */
  _backupRow (t) {
    const s = this._backup
    const level = backupLevel(s)
    // backupLevel da null sin estado: de aquí en adelante `s` existe.
    if (!level || !s) return ''
    const b = t.backup
    const details = []
    if (level === 'local') details.push(b.localDetail)
    else if (lacksPermission(s)) details.push(b.noPermissionDetail)
    else if (isRejected(s)) {
      // El motivo, si la bóveda lo dio (identity ≥ 0.107.2 + store ≥ 0.12.1): «caducó» se
      // arregla enlazando, y decirlo ahorra adivinar.
      if (s.error?.reason === 'expired') details.push(b.expiredDetail)
      details.push(b.rejectedDetail)
    }
    if (s.state === 'waiting') details.push(b.asleepDetail)
    if (s.pending && s.pending > 0) details.push(b.pending(s.pending))
    // Solo si la hubo EN ESTA SESIÓN: el almacén no recuerda la fecha entre recargas, y
    // «nunca» sería mentira en un aparato que sí respaldó ayer.
    if (level !== 'local' && s.lastSyncAt) {
      details.push(b.last + new Date(s.lastSyncAt).toLocaleString(this._lang === 'en' ? 'en-US' : 'es-EC', { dateStyle: 'short', timeStyle: 'short' }))
    }
    const relink = level === 'local' || (isRejected(s) && !lacksPermission(s)) || (s.state === 'off' && s.reason === 'revoked')
    const action = relink
      ? `<a class="item action"${this._profileTarget} href="${esc(this._profileVaultHref)}" data-testid="backup-relink">${esc(level === 'local' ? b.link : b.relink)}</a>`
      // «Sincronizar ahora» siempre que haya bóveda (0.19.0): un cambio hecho en otro aparato
      // llega en la próxima pasada, y quien lo está esperando no tiene por qué esperarla.
      : `<button class="item action" type="button" data-backup-retry="1" data-testid="backup-retry"${s.state === 'syncing' ? ' disabled' : ''}>${SYNC_SVG}<span>${esc(level === 'bad' ? b.retry : b.syncNow)}</span></button>`
    return `<div class="backup ${level}" data-testid="backup-status" data-backup="${level}">` +
      `<div class="backup-head"><i class="backup-dot ${level}" aria-hidden="true"></i><span>${esc(this._backupTitle(s, t))}</span></div>` +
      details.map((d) => `<small>${esc(d)}</small>`).join('') + action + '</div>'
  }

  _wireBackupRow () {
    const b = this._btn('[data-backup-retry]')
    const store = this._store
    if (!b || !store) return
    b.addEventListener('click', async (e) => {
      e.stopPropagation()
      b.disabled = true
      // El resultado ya llega por el evento 'vault'; aquí solo se evita el doble clic.
      try { await store.vaultSync() } catch (_) {} finally { b.disabled = false }
    })
  }
  // Compat: algunas apps setean `profileTheme` para el modal, que ya no existe. Se acepta
  // y se ignora, para no romperlas por un atributo que ahora no pinta nada.
  get profileTheme () { return this._profileTheme || null }
  /** @param {unknown} v */
  set profileTheme (v) { this._profileTheme = v || null }

  /**
   * Compat: alguna app (el home, para el onboarding «ponte un apodo») llama a esto para
   * abrir el perfil. El modal ya no existe, así que lleva a la página, que es donde de
   * verdad se edita. Se mantiene el nombre para no romperlas.
   */
  openMyProfile () { this._goToMyProfile() }

  /**
   * DÓNDE VIVE EL PERFIL, por si no es `profile.dotrino.com`.
   *
   * El menú llevaba esas tres direcciones fijas, y hay apps donde el perfil NO está ahí: la
   * extensión del gestor de contraseñas lo tiene en una página suya, porque su identidad
   * vive en el service worker y no en el iframe del ecosistema. Mandarlas a
   * profile.dotrino.com las llevaría a otra identidad distinta de la que están usando.
   *
   * Sin los atributos, todo sigue apuntando a donde apuntaba.
   */
  get _profileHref () { return this.getAttribute('profile-href') || PROFILE_URL }
  get _profileNewHref () { return this.getAttribute('profile-new-href') || CREATE_URL }
  get _profileAdoptHref () { return this.getAttribute('profile-adopt-href') || ADOPT_URL }
  get _profileLoginHref () { return this.getAttribute('profile-login-href') || LOGIN_URL }
  get _profileVaultHref () { return this.getAttribute('profile-vault-href') || VAULT_URL }
  /**
   * DÓNDE SE ABREN esas tres. Por defecto en la misma pestaña, como cualquier enlace.
   *
   * Con `profile-target="_blank"` se abren en una nueva, que es lo que necesita quien vive
   * en una ventana de la que no se puede salir — el popup de una extensión, donde navegar
   * mete el perfil dentro de una ventanita de 400px, o una pantalla de trabajo que no
   * quieres perder al mirar tu perfil.
   */
  get _profileTarget () {
    const t = this.getAttribute('profile-target')
    return t ? ` target="${esc(t)}" rel="noopener"` : ''
  }

  async _refreshButtonAvatar () {
    const id = this._identity
    if (!id) return
    // Respeta un avatar explícito que haya puesto la app; solo derivamos el nuestro.
    if (this.hasAttribute('avatar') && !this._avatarAuto) return
    try {
      let avatar = null
      try { const me = id.getMe ? await id.getMe() : null; if (me && me.avatar) avatar = me.avatar } catch (_) {}
      if (!avatar) {
        let pk = null
        try { const cur = id.currentProfile ? await id.currentProfile() : null; pk = cur && cur.pubkey } catch (_) {}
        if (!pk) pk = id.me && id.me.publickey
        if (pk) avatar = avatarDataUri(pk, { size: 72 })
      }
      // Solo si cambió: setAttribute dispara attributeChangedCallback → render
      // aunque el valor sea igual; el guard evita re-renders redundantes (y el
      // parpadeo del botón que desmonta el modal a medio abrir).
      if (avatar && this.getAttribute('avatar') !== avatar) { this._avatarAuto = true; this.setAttribute('avatar', avatar) }
    } catch (_) { /* deja el ícono genérico */ }
  }

  /**
   * CAMBIO RÁPIDO de perfil al pasar el ratón por el botón. Se carga la lista la primera
   * vez que hace falta (no en cada render) y se cierra al salir, al pulsar Escape o al
   * tocar fuera. Con teclado se abre al enfocar el botón, para que no sea solo de ratón.
   */
  _wireProfileMenu () {
    const wrap = this._root.querySelector('.profile-wrap')
    const menu = this._root.querySelector('.prof-menu')
    const btn = /** @type {HTMLElement | null} */ (this._root.querySelector('.profile'))
    if (!wrap || !menu || !btn) return

    // El menú se abre al PULSAR, no al pasar por encima: un menú que aparece solo porque
    // el ratón pasa cerca es incómodo, y además así el gesto es el mismo en el escritorio
    // y en el móvil, donde no existe el hover.
    if (!this._outsideListener) {
      this._outsideListener = (e) => { if (!this.contains(/** @type {Node | null} */ (e.target))) this._closeMenu() }
      document.addEventListener('click', this._outsideListener)
    }
    wrap.addEventListener('keydown', (e) => { if (/** @type {KeyboardEvent} */ (e).key === 'Escape') { this._closeMenu(); btn.focus() } })
  }

  async _openMenu () {
    const menu = /** @type {HTMLElement | null} */ (this._root.querySelector('.prof-menu'))
    const btn = this._root.querySelector('.profile')
    if (!menu || !btn) return
    await this._loadProfilesMenu()
    if (!menu.innerHTML) return
    menu.hidden = false
    btn.setAttribute('aria-expanded', 'true')
  }

  /** Los enlaces del menú: abrir, crear, adoptar, y entrar o salir. */
  /**
   * @param {typeof T.es} t
   * @param {unknown} loggedIn
   * @param {boolean} [canLogout]
   * @returns {string}
   */
  _profileLinks (t, loggedIn, canLogout) {
    return `<a class="item"${this._profileTarget} href="${esc(this._profileHref)}">${esc(t.openProfile)}</a>` +
      `<a class="item"${this._profileTarget} href="${esc(this._profileNewHref)}${this._profileNewHref === CREATE_URL ? '?return=' + encodeURIComponent(location.href) : ''}">＋ ${esc(t.newProfile)}</a>` +
      `<a class="item"${this._profileTarget} href="${esc(this._profileAdoptHref)}${this._profileAdoptHref === ADOPT_URL ? '?return=' + encodeURIComponent(location.href) : ''}">↧ ${esc(t.adoptProfile)}</a>` +
      (loggedIn
        ? (canLogout
            ? `<button class="item" type="button" data-logout="1">⇥ ${esc(t.logout)}</button>`
            : `<a class="item"${this._profileTarget} href="${esc(this._profileHref)}">⇥ ${esc(t.logout)}</a>`)
        : `<a class="item"${this._profileTarget} href="${esc(this._profileLoginHref)}${this._profileLoginHref === LOGIN_URL ? '?return=' + encodeURIComponent(location.href) : ''}">⇤ ${esc(t.login)}</a>`)
  }

  _closeMenu () {
    const menu = this._el('.prof-menu')
    const btn = this.shadowRoot?.querySelector('.profile')
    if (menu) menu.hidden = true
    if (btn) btn.setAttribute('aria-expanded', 'false')
  }

  /** Pinta la lista de perfiles del dispositivo (avatar + nombre + cuál está activo). */
  async _loadProfilesMenu () {
    const id = this._identity
    const menu = this._root.querySelector('.prof-menu')
    if (!menu) return
    const t = T[this._lang] || T.es
    // SIN IDENTIDAD el menú sale igual, con los enlaces y sin la lista: una página que no
    // carga la bóveda (la portada de una extensión o de un servicio) lleva el mismo botón
    // que cualquier app, y el botón no puede quedarse mudo al pulsarlo.
    if (!id || typeof id.listProfiles !== 'function') { menu.innerHTML = this._backupRow(t) + this._profileLinks(t, false); this._wireBackupRow(); return }
    try {
      const list = await id.listProfiles()
      if (!Array.isArray(list) || !list.length) return
      const rows = list.map((p) => {
        const img = p.avatar || avatarDataUri(p.pubkey || p.id || '', { size: 44 })
        const label = p.name || t.unnamedProfile
        // UNA CUENTA A LA QUE SE ENTRÓ CON CONTRASEÑA se dice, y si es de paso se dice
        // además que vive solo en esta pestaña: es lo que explica que no esté en las demás
        // y que al cerrar no quede nada.
        const note = p.login ? `<small class="note">${esc(p.login.address)}${p.login.volatile ? ' · ' + esc(t.onlyHere) : ''}</small>` : ''
        const dot = `<i class="wait-dot" data-testid="profile-waiting" role="img" aria-label="${esc(t.waiting)}" title="${esc(t.waiting)}"${this._waiting?.has(p.id) ? '' : ' hidden'}></i>`
        return p.current
          ? `<div class="item" data-profile="${esc(p.id)}" aria-current="true"><i class="av"><img src="${esc(img)}" alt="" />${dot}</i><span>${esc(label)}${note}</span><span class="mark" aria-hidden="true">✓</span></div>`
          : `<button class="item" type="button" data-profile="${esc(p.id)}" data-switch="${esc(p.id)}"><i class="av"><img src="${esc(img)}" alt="" />${dot}</i><span>${esc(label)}${note}</span></button>`
      }).join('')
      // SALIR solo aparece cuando hay de dónde salir: la cuenta activa se abrió con una
      // contraseña. Para las demás no existe — de una cuenta tuya no se «sale».
      //
      // Y si la app empaqueta un `@dotrino/identity` anterior a 0.96.1, su cliente no tiene
      // `logoutLogin`: el botón no haría NADA y el usuario se quedaría dentro sin saber por
      // qué. En ese caso se enseña igual, pero llevando a la página del perfil, que sí sabe
      // cerrarlo. Un botón que calla es peor que uno que te manda a otro sitio.
      const loggedIn = list.find((p) => p.current && p.login)
      const canLogout = typeof id.logoutLogin === 'function'
      menu.innerHTML = this._backupRow(t) + `<div class="head">${esc(t.profiles)}</div>${rows}<div class="sep"></div>` +
        this._profileLinks(t, loggedIn, canLogout)
      this._wireBackupRow()
      /** @type {NodeListOf<HTMLButtonElement>} */ const switches = menu.querySelectorAll('[data-switch]')
      switches.forEach((b) => b.addEventListener('click', async () => {
        b.disabled = true
        // Cambiar de perfil NO es reactivo por diseño: se recarga para que toda la app
        // arranque con el nuevo (las pestañas abiertas conservan el suyo).
        try { await id.switchProfile(b.getAttribute('data-switch')); location.reload() } catch (_) { b.disabled = false }
      }))
      /** @type {HTMLButtonElement | null} */ const logoutBtn = menu.querySelector('[data-logout]')
      const logout = id.logoutLogin
      if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
          logoutBtn.disabled = true
          // Salir borra la cuenta de este navegador: hay que recargar igual que al
          // cambiarse, porque la app entera está corriendo con ella.
          try { await /** @type {() => Promise<unknown>} */ (logout).call(id); location.reload() } catch (_) { logoutBtn.disabled = false }
        })
      }
    } catch (_) { /* sin perfiles que ofrecer: el botón sigue funcionando igual */ }
  }

  /**
   * Pulsar el avatar abre (o cierra) el menú: tus perfiles para cambiar, «Abrir mi perfil»
   * y «Crear perfil». Un solo gesto, el mismo en escritorio y en móvil.
   *
   * No abre ningún modal: el de TU perfil se quitó porque duplicaba
   * `profile.dotrino.com`. El modal sigue vivo para ver el perfil de OTRA persona, pero
   * eso lo monta cada app.
   */
  /** @param {Event} [ev] */
  _onProfileClick (ev) {
    const evt = new CustomEvent('dotrino-profile', { bubbles: true, composed: true, cancelable: true })
    if (!this.dispatchEvent(evt)) return // la app lo maneja a su manera
    ev?.stopPropagation?.() // que no lo cierre el listener de «clic fuera»
    const menu = this._el('.prof-menu')
    if (menu && !menu.hidden) this._closeMenu()
    else this._openMenu()
  }

  _goToMyProfile () {
    try { location.href = this._profileHref } catch (_) {}
  }

  /* ----- Estadísticas de red ----- */

  /** El botón se ve solo si hay un cliente del transporte en la página. */
  _paintNetButton () {
    const b = this._el('.net')
    if (b) b.hidden = !transports().length
  }

  _openNet () {
    const m = this._el('.net-modal')
    if (!m) return
    this._netOpen = true
    m.hidden = false
    this._root.querySelector('.net')?.setAttribute('aria-expanded', 'true')
    this._paintNet()
    clearInterval(this._netTimer ?? undefined)
    this._netTimer = setInterval(() => this._paintNet(), 1000)
    /** @type {HTMLElement | null} */ const close = m.querySelector('.net-close')
    close?.focus()
  }

  _closeNet () {
    this._netOpen = false
    clearInterval(this._netTimer ?? undefined); this._netTimer = null
    const m = this._el('.net-modal')
    if (m) m.hidden = true
    this.shadowRoot?.querySelector('.net')?.setAttribute('aria-expanded', 'false')
  }

  /** Pide las cifras a cada cliente y repinta el cuerpo del modal. */
  async _paintNet () {
    const body = this.shadowRoot?.querySelector('.net-body')
    if (!body || !this._netOpen) return
    const lang = this._lang
    const t = (T[lang] || T.es).net
    const list = await Promise.all(transports().map(async (c) => {
      try { return await c.stats() } catch (e) { return /** @type {NetError} */ ({ error: /** @type {{ message?: string } | null | undefined} */ (e)?.message || String(e), url: c.url }) }
    }))
    if (!this._netOpen) return
    this._netLast = list
    const html = list.map((s) => this._netTransport(s, t, lang)).join('') || `<p class="net-empty">${esc(t.none)}</p>`
    body.innerHTML = html + `<p class="net-note">${esc(t.note)}</p>`
  }

  /**
   * @param {NetStats | NetError} entry
   * @param {typeof T.es.net} t
   * @param {string} lang
   * @returns {string}
   */
  _netTransport (entry, t, lang) {
    let host = entry.url
    try { host = new URL(/** @type {string} */ (entry.url)).host } catch (_) {}
    if (entry.error) return `<section class="net-tr"><div class="net-head"><b>${esc(host)}</b></div><p class="net-empty">${esc(entry.error)}</p></section>`
    const s = /** @type {NetStats} */ (entry)
    const sinceTime = new Date(s.since).toLocaleTimeString(lang === 'en' ? 'en-US' : 'es-EC', { hour: '2-digit', minute: '2-digit' })
    const { talking, silent, unknown } = splitPeers(s.peers)
    const rows = (talking.length
      ? talking.map((p) => this._netPeer(p, t, lang)).join('')
      : `<p class="net-empty">${esc(t.none)}</p>`) +
      (silent.count ? `<p class="net-empty" data-testid="net-silent">${esc(t.noAnswer)}: ${silent.count} · ↑ ${esc(fmtBytes(silent.bytesOut, lang))}</p>` : '') +
      (unknown.count ? `<p class="net-empty" data-testid="net-unknown">${esc(t.unknownSenders)}: ${unknown.count} · ↓ ${esc(fmtBytes(unknown.bytesIn, lang))}</p>` : '')
    return `<section class="net-tr" data-testid="net-transport">
      <div class="net-head">
        <span class="net-state ${s.connected ? 'on' : 'off'}" aria-hidden="true"></span>
        <b>${esc(t.server)} · ${esc(host)}</b>
        <small>${esc(s.connected ? t.connected : t.disconnected)}${s.app ? ' · ' + esc(s.app) : ''} · ${esc(t.since)} ${esc(sinceTime)}</small>
      </div>
      <div class="net-total">
        <span>${esc(t.allProxy)}</span>
        <span>↓ ${esc(fmtBytes(s.proxy.bytesIn, lang))}</span>
        <span>↑ ${esc(fmtBytes(s.proxy.bytesOut, lang))}</span>
      </div>
      <div class="net-sub">${esc(t.connections)} (${talking.length})</div>
      ${rows}
    </section>`
  }

  /**
   * @param {NetPeer} p
   * @param {typeof T.es.net} t
   * @param {string} lang
   * @returns {string}
   */
  _netPeer (p, t, lang) {
    const who = p.pubkey || p.token || ''
    const img = p.pubkey ? `<img src="${esc(avatarDataUri(p.pubkey, { size: 40 }))}" alt="" />` : '<i class="net-anon" aria-hidden="true"></i>'
    const path = /** @type {Record<string, string>} */ (t.path)
    const route = /** @type {Record<string, string>} */ (t.route)
    /** @param {PathBytes} o */
    const breakdown = (o) => Object.entries(o).filter(([, v]) => v > 0)
      .map(([k, v]) => `${esc(path[k] || k)} ${esc(fmtBytes(v, lang))}`).join(' · ')
    const dIn = breakdown(p.bytesIn); const dOut = breakdown(p.bytesOut)
    return `<div class="net-peer" data-testid="net-peer" data-route="${esc(p.route)}">
      ${img}
      <div class="net-who">
        <span title="${esc(who)}">${esc(shortKey(who))}</span>
        <em class="net-route ${esc(p.route)}">${esc(route[p.route] || p.route)}</em>
      </div>
      <div class="net-bytes">
        <span title="${esc(t.received)}${dIn ? ': ' + dIn : ''}">↓ ${esc(fmtBytes(sum(p.bytesIn), lang))}</span>
        <span title="${esc(t.sent)}${dOut ? ': ' + dOut : ''}">↑ ${esc(fmtBytes(sum(p.bytesOut), lang))}</span>
        <small>${p.msgsIn + p.msgsOut} ${esc(t.msgs)}</small>
      </div>
      ${dIn || dOut ? `<div class="net-split">${dIn ? `↓ ${dIn}` : ''}${dIn && dOut ? '<br>' : ''}${dOut ? `↑ ${dOut}` : ''}</div>` : ''}
    </div>`
  }

  _resolveLang () {
    const a = (this.getAttribute('lang') || 'auto').toLowerCase()
    if (a === 'es' || a === 'en') return a
    let saved = null
    try { saved = localStorage.getItem('dotrino.lang') } catch (_) {}
    if (saved === 'es' || saved === 'en') return saved
    return (navigator.language || 'es').toLowerCase().startsWith('en') ? 'en' : 'es'
  }

  get lang () { return this._lang }

  /**
   * OJO: este setter no es opcional. `lang` es una propiedad NATIVA de
   * HTMLElement, así que el getter de arriba la sombrea; sin setter, asignar la
   * propiedad (`el.lang = 'es'`) NO reflejaba al atributo y se perdía EN
   * SILENCIO — sin error, ni siquiera en modo estricto. Y Vue, cuando el
   * elemento tiene la propiedad (`'lang' in el` → siempre, es nativa), prefiere
   * asignarla antes que el atributo: o sea que `:lang="lang"` era un no-op y el
   * topbar se quedaba con el idioma del NAVEGADOR. Síntoma: una app en español
   * abierta en un navegador en inglés servía `<html lang="en">` y el header en
   * inglés, rompiendo la coherencia lang/og:locale que pide §7.
   */
  set lang (v) {
    const l = String(v || '').toLowerCase()
    if (l !== 'es' && l !== 'en' && l !== 'auto') return
    this.setAttribute('lang', l)   // → attributeChangedCallback re-resuelve el idioma
  }

  /** @param {string | undefined} l */
  setLang (l) {
    if (l !== 'es' && l !== 'en') return
    this._lang = l
    try { localStorage.setItem('dotrino.lang', l) } catch (_) {}
    document.documentElement.lang = l
    // propagar a los sub-componentes que aceptan lang
    for (const sel of ['dotrino-support', 'dotrino-back']) {
      this._root.querySelector(sel)?.setAttribute('lang', l)
    }
    this.render()
    this.dispatchEvent(new CustomEvent('dotrino-lang', { detail: { lang: l }, bubbles: true, composed: true }))
  }

  render () {
    const lang = this._lang
    const t = T[lang]
    const has = (/** @type {string} */ a) => this.hasAttribute(a)
    const brand = this.getAttribute('brand') || ''
    const icon = this.getAttribute('icon') || ''
    const brandHref = this.getAttribute('brand-href') || './'
    const avatar = this.getAttribute('avatar') || ''
    const home = this.getAttribute('home') || 'https://dotrino.com'

    // `support-no-bubble` apaga la burbuja que la moneda enseña sola la primera vez. En
    // una página tiene sentido; en una ventana pequeña que se abre y se cierra veinte
    // veces al día —el popup de una extensión— tapa el contenido en cada apertura. La
    // moneda ya lo admite (`no-bubble`); lo que faltaba era poder decírselo desde aquí.
    //
    // `support-no-count` apaga el conteo de aperturas de la moneda, que se registra en
    // el store COMPARTIDO (store.dotrino.com, un iframe). Una app que no puede hablarle a
    // ningún dominio de Dotrino —el Inspector corre en tu máquina y esa es su promesa—
    // no tenía forma de evitarlo desde el topbar y le salía un iframe bloqueado en la
    // consola. El conteo es opt-out, no opt-in: las apps del ecosistema lo quieren.
    //
    // `support-*` se propaga TAL CUAL a la moneda. Incluye lo de compartir
    // (share-url/share-text/app/x-handle): la moneda vive en NUESTRO shadow DOM
    // y la recreamos en cada render, así que una app que quisiera enchufar su
    // enlace de invitación (los referidos de Critters/Diamonds, §12.3) no tenía
    // forma de llegar y terminaba metiendo un MutationObserver dentro de este
    // shadowRoot para re-aplicar el atributo. Eso es culpa nuestra, no de la app.
    const support = has('no-support') ? '' : `<dotrino-support
      class="coin" part="coin"
      href="${this._attr('support-href') || 'https://ko-fi.com/dotrino'}"
      ${this._attr('support-repo') ? `repo="${this._attr('support-repo')}"` : ''}
      ${this._attr('support-discord') ? `discord="${this._attr('support-discord')}"` : ''}
      ${this._attr('support-share-url') ? `share-url="${this._attr('support-share-url')}"` : ''}
      ${this._attr('support-share-text') ? `share-text="${this._attr('support-share-text')}"` : ''}
      ${this._attr('support-app') ? `app="${this._attr('support-app')}"` : ''}
      ${this._attr('support-x-handle') ? `x-handle="${this._attr('support-x-handle')}"` : ''}
      ${has('support-contact') ? 'contact' : ''}
      ${has('support-no-count') ? 'no-count' : ''}
      ${has('support-no-bubble') ? 'no-bubble' : ''}
      lang="${lang}"></dotrino-support>`

    // El botón va envuelto para poder colgarle el CAMBIO RÁPIDO de perfil: al pasar el
    // ratón (o al enfocarlo con el teclado) aparece la lista de perfiles de este
    // dispositivo. Un clic sigue abriendo tu perfil, como siempre.
    const profile = has('profile') ? `<div class="profile-wrap" part="profile-wrap">
      <button class="profile" part="profile" type="button"
        title="${t.profile}" aria-label="${t.profile}" data-testid="my-profile"
        aria-haspopup="true" aria-expanded="false">
        ${avatar ? `<img src="${avatar}" alt="" />` : PROFILE_SVG}</button>
      <i class="backup-dot" part="backup-dot" data-testid="backup-dot" aria-hidden="true" hidden></i>
      <i class="wait-dot" part="wait-dot" data-testid="wait-dot" aria-hidden="true"${this._waitingOther ? '' : ' hidden'}></i>
      <div class="prof-menu" part="profile-menu" data-testid="profile-menu" hidden></div>
    </div>` : ''

    const net = has('no-net') ? '' : `<button class="net" part="net" type="button" hidden
      title="${t.net.button}" aria-label="${t.net.button}" data-testid="net-stats"
      aria-haspopup="dialog" aria-expanded="false">${NET_SVG}</button>`

    const back = has('no-back') ? '' : `<dotrino-back class="back" part="back" lang="${lang}" home="${home}"></dotrino-back>`

    const theme = has('theme') ? `<button class="theme" part="theme" type="button" data-testid="theme-toggle"></button>` : ''

    const langToggle = has('no-lang') ? '' : `<div class="lang" part="lang" role="group" aria-label="es / en">
      <button type="button" part="lang-btn" class="${lang === 'es' ? 'on' : ''}" data-lang="es">ES</button>
      <button type="button" part="lang-btn" class="${lang === 'en' ? 'on' : ''}" data-lang="en">EN</button></div>`

    this._root.innerHTML = `
      <style>
        :host {
          display: block;
          --dt-bg: var(--dotrino-topbar-bg, rgba(20, 16, 40, .82));
          --dt-line: var(--dotrino-topbar-border, #2a2350);
          --dt-text: var(--dotrino-topbar-text, #e7e3ff);
          --dt-muted: var(--dotrino-topbar-muted, #9a92c4);
          --dt-accent: var(--dotrino-topbar-accent, #7c3aed);
          --dt-pad: var(--dotrino-topbar-pad, 10px clamp(12px, 4vw, 20px));
          --dt-gap: var(--dotrino-topbar-gap, 12px);
          --dt-font: var(--dotrino-topbar-font, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif);
        }
        .bar {
          display: flex; align-items: center; gap: var(--dt-gap); flex-wrap: wrap;
          padding: var(--dt-pad);
          padding-top: calc(env(safe-area-inset-top) + 10px);
          padding-left: max(clamp(12px, 4vw, 20px), env(safe-area-inset-left));
          padding-right: max(clamp(12px, 4vw, 20px), env(safe-area-inset-right));
          background: var(--dt-bg); color: var(--dt-text);
          border-bottom: 1px solid var(--dt-line);
          backdrop-filter: blur(8px); box-sizing: border-box;
          font-family: var(--dt-font);
        }
        /* La marca y el volver se anclan ARRIBA: si las acciones envuelven a varias
           líneas (móvil angosto), la marca no debe flotar al centro vertical. */
        .back, .brand { align-self: flex-start; }
        .brand { display: flex; align-items: center; gap: 8px; text-decoration: none; color: inherit; font-weight: 700; min-width: 0; min-height: 38px; }
        .brand img { width: 28px; height: 28px; border-radius: 8px; flex: 0 0 auto; }
        .brand span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .mid { display: flex; align-items: center; gap: 8px; min-width: 0; }
        /* Las acciones se envuelven UNA A UNA (no todo el grupo de golpe): al
           faltar espacio, solo el/los iconos que no caben bajan a otra línea,
           empezando por el de MÁS A LA IZQUIERDA (el primero visual). Truco:
           el DOM va en orden inverso + flex-direction:row-reverse → el orden
           visual es el correcto (end … trailing), pero el que "sobra" y se
           envuelve es el ÚLTIMO del DOM = el primero visual (izquierda).
           flex:1 + min-width:0 obliga a que envuelvan los ITEMS (no el grupo). */
        .actions {
          display: flex; align-items: center; gap: 10px;
          /* flex-basis:0 (no auto): así el corte de línea NO envuelve la caja de
             acciones entera junto a la marca; se queda en la fila y son sus ITEMS
             los que envuelven uno a uno cuando falta ancho. */
          flex: 1 1 0; min-width: 0;
          flex-wrap: wrap; flex-direction: row-reverse; justify-content: flex-start;
          row-gap: 8px;
        }
        .back { --cc-back-color: var(--dt-text); }
        /* Toggle de idioma = UN control segmentado (una sola pieza con borde
           único), no dos botones sueltos. Ambas opciones visibles (§9), la
           activa rellena con el color de acento. */
        .lang { display: inline-flex; border: 1px solid var(--dt-line); border-radius: 999px; overflow: hidden; }
        .lang button {
          background: transparent; border: none; color: var(--dt-muted);
          padding: 5px 11px; cursor: pointer; font: inherit; font-size: 13px; font-weight: 700;
        }
        .lang button + button { border-left: 1px solid var(--dt-line); }
        .lang button:hover { color: var(--dt-text); }
        .lang button.on { background: var(--dt-accent); color: var(--dotrino-topbar-accent-text, #fff); }
        .profile {
          width: 36px; height: 36px; padding: 0; border-radius: 50%;
          display: inline-flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid var(--dt-line); color: var(--dt-muted);
          cursor: pointer; overflow: hidden;
        }
        .profile:hover { color: var(--dt-text); border-color: var(--dt-accent); }
        .profile img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; }
        .profile-wrap { position: relative; display: inline-flex; }
        .prof-menu {
          position: absolute; top: calc(100% + 6px); right: 0; z-index: 60;
          min-width: 208px; max-width: 280px; padding: 6px;
          background: var(--dt-bg, #0f1725); border: 1px solid var(--dt-border, #1e2a3d);
          border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.35);
          display: flex; flex-direction: column; gap: 2px;
        }
        .prof-menu[hidden] { display: none; }
        .prof-menu .item {
          /* box-sizing es lo que arregla que el resaltado del ratón se saliera de la caja:
             con width:100% MÁS el relleno, cada fila medía 16px de más y pintaba su fondo
             por encima del borde del menú (y de paso empujaba el visto contra él). */
          display: flex; align-items: center; gap: 8px; width: 100%; box-sizing: border-box;
          padding: 7px 8px; border: 0; border-radius: 9px; cursor: pointer;
          background: transparent; color: var(--dt-text, #dbe7f7); font: inherit; font-size: 13px; text-align: left;
          text-decoration: none;
        }
        .prof-menu .item:hover, .prof-menu .item:focus-visible { background: var(--dt-bg-2, #17263c); }
        .prof-menu .item[aria-current="true"] { color: var(--dt-accent, #9cc4ff); font-weight: 600; }
        .prof-menu .item .sync-ico { width: 16px; height: 16px; flex: 0 0 auto; }
        .prof-menu .item[disabled] .sync-ico { animation: dt-sync-spin 1s linear infinite; }
        @keyframes dt-sync-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .prof-menu .item[disabled] .sync-ico { animation: none; } }
        .prof-menu .item img { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; flex: 0 0 auto; }
        /* El círculo de sin leer va SOBRE el avatar, como en el botón de perfil (dueño, 2026-12-18). */
        .prof-menu .item .av { position: relative; display: inline-flex; flex: 0 0 auto; }
        .prof-menu .item .av > .wait-dot {
          position: absolute; right: -3px; top: -3px; width: 10px; height: 10px; pointer-events: none;
          border: 2px solid var(--dotrino-topbar-dot-ring, #141028);
        }
        .prof-menu .item span { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .prof-menu .item .note { display: block; font-size: 11px; font-weight: 400; color: var(--dt-muted, #8ea0b8); overflow: hidden; text-overflow: ellipsis; }
        /* El ✓ del perfil activo, con su propio hueco: antes iba pegado al borde. */
        .prof-menu .item .mark { flex: 0 0 auto; margin-left: 2px; opacity: .9; }
        .prof-menu .sep { height: 1px; margin: 4px 2px; background: var(--dt-border, #1e2a3d); }
        .prof-menu .head { padding: 4px 8px 2px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--dt-muted, #8ea0b8); }
        .profile svg { width: 20px; height: 20px; }
        /* EL PUNTO DEL RESPALDO, sobre el botón de perfil. Verde: respaldado. Ámbar: subiendo.
           Gris: solo en este navegador (normal si no hay bóveda). Rojo: no se respalda. */
        .backup-dot {
          width: 10px; height: 10px; border-radius: 50%; display: inline-block; flex: 0 0 auto;
          background: var(--dt-muted); box-sizing: border-box;
        }
        .backup-dot[hidden] { display: none; }
        .profile-wrap > .backup-dot {
          position: absolute; right: -1px; bottom: -1px; pointer-events: none;
          border: 2px solid var(--dotrino-topbar-dot-ring, #141028);
        }
        /* Mensajes sin leer en una cuenta: arriba, que abajo va el respaldo. */
        .wait-dot {
          width: 11px; height: 11px; border-radius: 50%; display: inline-block; flex: 0 0 auto; box-sizing: border-box;
          background: var(--dotrino-topbar-waiting, var(--dt-accent, #9cc4ff));
        }
        .wait-dot[hidden] { display: none; }
        .profile-wrap > .wait-dot {
          position: absolute; right: -2px; top: -2px; width: 13px; height: 13px; pointer-events: none;
          border: 2px solid var(--dotrino-topbar-dot-ring, #141028);
        }
        .backup-dot.ok { background: var(--dotrino-topbar-ok, #22c55e); }
        .backup-dot.busy { background: var(--dotrino-topbar-busy, #f59e0b); }
        .backup-dot.local { background: var(--dt-muted); }
        .backup-dot.bad { background: var(--dotrino-topbar-bad, #ef4444); }
        .profile-wrap > .backup-dot.bad { width: 12px; height: 12px; }
        .prof-menu .backup {
          display: flex; flex-direction: column; gap: 3px; padding: 7px 8px 8px; margin-bottom: 4px;
          border-radius: 9px; border: 1px solid var(--dt-border, #1e2a3d); font-size: 13px;
          color: var(--dt-text, #dbe7f7); white-space: normal;
        }
        .prof-menu .backup.bad { border-color: var(--dotrino-topbar-bad, #ef4444); }
        .prof-menu .backup-head { display: flex; align-items: center; gap: 8px; font-weight: 600; }
        .prof-menu .backup small { display: block; font-size: 11.5px; color: var(--dt-muted, #8ea0b8); line-height: 1.35; }
        .prof-menu .backup .action { margin-top: 4px; justify-content: center; border: 1px solid var(--dt-line); font-weight: 600; }
        /* RED: el botón, y el modal con las conexiones. */
        .net {
          width: 36px; height: 36px; padding: 0; border-radius: 50%;
          display: inline-flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid var(--dt-line); color: var(--dt-muted); cursor: pointer;
        }
        .net[hidden] { display: none; }
        .net:hover { color: var(--dt-text); border-color: var(--dt-accent); }
        .net svg { width: 19px; height: 19px; }
        .theme {
          width: 36px; height: 36px; padding: 0; border-radius: 50%;
          display: inline-flex; align-items: center; justify-content: center;
          background: transparent; border: 1px solid var(--dt-line); color: var(--dt-muted); cursor: pointer;
        }
        .theme:hover { color: var(--dt-text); border-color: var(--dt-accent); }
        .theme svg { width: 19px; height: 19px; }
        .net-modal { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; font-family: var(--dt-font); }
        .net-modal[hidden] { display: none; }
        .net-back { position: absolute; inset: 0; background: rgba(0,0,0,.55); }
        .net-dialog {
          position: relative; width: min(560px, calc(100vw - 24px)); max-height: calc(100vh - 48px);
          display: flex; flex-direction: column; overflow: hidden;
          /* El fondo es el de la barra (el tema de la app): con uno oscuro fijo, una app de tema
             claro dejaba texto oscuro sobre fondo oscuro. Sin tema, el oscuro por defecto y
             opaco (el de la barra es translúcido). */
          background: var(--dotrino-topbar-modal-bg, var(--dotrino-topbar-bg, #141028)); color: var(--dt-text);
          border: 1px solid var(--dt-line); border-radius: 14px; box-shadow: 0 20px 50px rgba(0,0,0,.45);
        }
        .net-top { display: flex; align-items: center; justify-content: space-between; padding: 12px 14px; border-bottom: 1px solid var(--dt-line); }
        .net-top h2 { margin: 0; font-size: 16px; }
        .net-copy { background: transparent; border: 1px solid var(--dt-muted); color: var(--dt-text); font: inherit; font-size: 12px; cursor: pointer; padding: 3px 10px; border-radius: 8px; margin-left: auto; margin-right: 6px; }
        .net-copy:hover { background: rgba(255,255,255,.06); }
        .net-close { background: transparent; border: 0; color: var(--dt-muted); font-size: 16px; cursor: pointer; padding: 4px 8px; border-radius: 8px; }
        .net-close:hover { color: var(--dt-text); background: rgba(255,255,255,.06); }
        .net-body { overflow: auto; padding: 10px 14px 14px; font-size: 13px; }
        .net-tr + .net-tr { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--dt-line); }
        .net-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
        .net-head small { flex-basis: 100%; color: var(--dt-muted); }
        .net-state { width: 9px; height: 9px; border-radius: 50%; background: var(--dotrino-topbar-bad, #ef4444); }
        .net-state.on { background: var(--dotrino-topbar-ok, #22c55e); }
        .net-total { display: flex; gap: 12px; margin: 8px 0; padding: 8px 10px; border-radius: 9px; border: 1px solid var(--dt-line); }
        .net-total span:first-child { flex: 1 1 auto; color: var(--dt-muted); }
        .net-total span + span, .net-bytes span { white-space: nowrap; font-variant-numeric: tabular-nums; }
        .net-sub { margin: 10px 0 4px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: var(--dt-muted); }
        .net-peer {
          display: grid; grid-template-columns: 28px minmax(0, 1fr) auto; gap: 4px 10px; align-items: center;
          padding: 8px 4px; border-bottom: 1px solid var(--dt-line);
        }
        .net-peer:last-child { border-bottom: 0; }
        .net-peer img, .net-anon { width: 28px; height: 28px; border-radius: 50%; }
        .net-anon { display: inline-block; background: var(--dt-line); }
        .net-who { display: flex; flex-direction: column; min-width: 0; }
        .net-who span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ui-monospace, monospace; font-size: 12px; }
        .net-route { font-style: normal; font-size: 11.5px; font-weight: 600; color: var(--dt-muted); }
        .net-route.direct { color: var(--dotrino-topbar-ok, #22c55e); }
        .net-route.turn { color: #60a5fa; }
        .net-route.webrtc { color: #60a5fa; }
        .net-route.connecting, .net-route.failed { color: var(--dotrino-topbar-busy, #f59e0b); }
        .net-bytes { display: flex; flex-direction: column; align-items: flex-end; font-variant-numeric: tabular-nums; }
        .net-bytes small { color: var(--dt-muted); font-size: 11px; }
        .net-split { grid-column: 2 / -1; color: var(--dt-muted); font-size: 11px; line-height: 1.4; }
        .net-empty { color: var(--dt-muted); margin: 6px 0; }
        .net-note { color: var(--dt-muted); font-size: 11px; margin: 12px 0 0; }
        /* La barra hace flex-wrap: las acciones bajan a otra fila SOLO si no caben
           (overflow real), no siempre. Al envolver, margin-left:auto las mantiene
           a la derecha y la marca se queda arriba-izquierda. */

        /*
         * LA FILA MÓVIL, DE VERDAD (CONVENCIONES §5: «marca en su fila a la izquierda,
         * botones abajo a la derecha»).
         *
         * Envolver ITEM A ITEM —lo de arriba— se porta bien cuando falta poco, y muy mal
         * cuando falta mucho: en un teléfono de 400 px la caja de acciones se quedaba en
         * 77 px y sus tres controles caían uno por línea, cada uno en su propia fila
         * pegada al borde derecho. La barra medía 188 px de alto y el botón de perfil
         * aparecía solo, a media pantalla. Se veía roto porque lo estaba.
         *
         * Aquí manda una REJILLA de dos filas, que es lo que se quería desde el principio:
         * arriba volver + marca + TODAS las acciones en una fila a la derecha; abajo, las
         * acciones de la app (el slot del medio) a lo ancho. 188 px → 93 px.
         *
         * La columna de la marca es la única elástica (minmax(0, 1fr)), así que lo que
         * cede cuando falta ancho es el NOMBRE —con sus puntos suspensivos— y nunca un
         * botón, que es lo que no se puede partir.
         */
        @media (max-width: 600px) {
          .bar {
            display: grid; align-items: center;
            grid-template-columns: auto minmax(0, 1fr) auto;
            grid-template-areas: "back brand actions" "mid mid mid";
            column-gap: var(--dt-gap); row-gap: 8px;
          }
          /* En la rejilla ya no hace falta anclarlos arriba: cada uno tiene su celda. */
          .back { grid-area: back; align-self: center; }
          .brand { grid-area: brand; align-self: center; }
          .actions { grid-area: actions; justify-self: end; flex: 0 0 auto; }
          .mid { grid-area: mid; flex-wrap: wrap; row-gap: 6px; }
          /* Sin acciones de la app, la segunda fila no existe (si no, dejaba un hueco). */
          .mid:empty { display: none; }
        }
        /*
         * MUY ANGOSTO: LA MARCA SE QUEDA EN EL ICONO.
         *
         * A 360 px el nombre se recortaba a «Do…», que no identifica nada; el icono sí. Se
         * esconde SOLO cuando hay icono que lo sustituya — una app sin icono conserva su
         * nombre aunque se recorte, porque quedarse sin las dos cosas es peor. Y solo
         * afecta al nombre que pinta el componente: si la app trae su marca por el slot,
         * es su decisión y no se toca.
         */
        @media (max-width: 430px) {
          .brand.with-icon span { display: none; }
        }
      </style>
      <header class="bar" part="bar">
        ${back}
        <a class="brand${icon ? ' with-icon' : ''}" part="brand" href="${brandHref}">
          <slot name="brand">
            ${icon ? `<img part="brand-icon" src="${icon}" alt="" width="28" height="28" onerror="this.style.display='none'" />` : ''}
            ${brand ? `<span part="brand-name">${brand}</span>` : ''}
          </slot>
        </a>
        <div class="mid" part="mid"><slot></slot></div>
        <div class="actions" part="actions">
          <!-- DOM en orden INVERSO (row-reverse lo vuelve al orden visual:
               end … idioma … perfil … support … trailing). El último del DOM
               = el primero visual (izquierda) es el primero en envolverse. -->
          <slot name="trailing"></slot>
          ${support}
          ${profile}
          ${langToggle}
          ${theme}
          ${net}
          <slot name="end"></slot>
        </div>
      </header>
      <div class="net-modal" part="net-modal" hidden>
        <div class="net-back" data-net-close="1"></div>
        <div class="net-dialog" role="dialog" aria-modal="true" aria-label="${t.net.title}" data-testid="net-modal">
          <div class="net-top"><h2>${t.net.title}</h2>
            <button class="net-copy" type="button" data-testid="net-copy">${t.net.copy}</button>
            <button class="net-close" type="button" data-net-close="1" aria-label="${t.net.close}" data-testid="net-close">✕</button></div>
          <div class="net-body"></div>
        </div>
      </div>`

    /** @type {NodeListOf<HTMLButtonElement>} */ const langButtons = this._root.querySelectorAll('.lang button')
    langButtons.forEach((b) =>
      b.addEventListener('click', () => this.setLang(b.dataset.lang)))
    this._paintThemeButton()
    this._root.querySelector('.theme')?.addEventListener('click', () => {
      // Elige lo contrario de lo que SE VE (no de lo guardado: con `auto` lo que se ve es
      // lo del sistema). Vuelve a seguir al sistema borrando la elección en el perfil.
      setTheme(resolvedTheme() === 'dark' ? 'light' : 'dark')
      this._paintThemeButton()
      this.dispatchEvent(new CustomEvent('dotrino-theme', { detail: { theme: resolvedTheme() }, bubbles: true, composed: true }))
    })
    this._root.querySelector('.profile')?.addEventListener('click', (e) => this._onProfileClick(e))
    this._wireProfileMenu()
    this._paintBackup()
    this._paintNetButton()
    this._root.querySelector('.net')?.addEventListener('click', () => this._openNet())
    this._root.querySelectorAll('[data-net-close]').forEach((b) => b.addEventListener('click', () => this._closeNet()))
    // «Copiar»: las cifras como texto, para pegarlas en un chat (dueño, 2026-10-07). Las mismas
    // líneas que copian Android e iOS (`NetworkStats.report` de dotrino-native).
    this._root.querySelector('.net-copy')?.addEventListener('click', async (e) => {
      const b = /** @type {HTMLElement} */ (e.currentTarget)
      try { await navigator.clipboard.writeText(await netReport(this._netLast || [])) } catch (_) { return }
      const t = (T[this._lang] || T.es).net
      b.textContent = t.copied
      setTimeout(() => { b.textContent = t.copy }, 1500)
    })
    this._root.querySelector('.net-modal')?.addEventListener('keydown', (e) => { if (/** @type {KeyboardEvent} */ (e).key === 'Escape') this._closeNet() })
    // Un re-render (cambio de idioma, de avatar) rehace el shadow DOM: si el modal estaba
    // abierto, se vuelve a abrir con el texto nuevo.
    if (this._netOpen) this._openNet()
  }

  /** @param {string} n */
  _attr (n) { return this.getAttribute(n) }
}

if (!customElements.get('dotrino-topbar')) customElements.define('dotrino-topbar', DotrinoTopbar)
export { DotrinoTopbar }
