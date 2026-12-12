# @dotrino/topbar

> **Parte del ecosistema [Dotrino](https://dotrino.com).** Sin anuncios, sin
> cookies, sin rastreo.

La **barra superior estándar** del ecosistema Dotrino, en **un solo Web
Component**. Deja de reimplementar (y de desviar) el header en cada app.

Empaqueta, en el orden y comportamiento normados (CONVENCIONES §5/§6/§9):

```
[◀ volver] [icono + nombre]   … acciones de la app …   [ES|EN] [perfil] [🪙 support]
```

con la **segunda fila de acciones en móvil**, `env(safe-area-inset-*)`, Shadow
DOM (sin JS de terceros ni cookies) y estética oscura tematizable. Reúne las tres
piezas compartidas para que la app importe **una sola cosa**:

- **`@dotrino/nav`** → chevron de
  volver + captura del botón físico Android / gesto iOS / atrás del navegador.
- **`@dotrino/support`** →
  moneda de soporte/donación.
- Botón de **perfil** (atributo `profile`), en **toda** página: también la portada de un
  servicio o de una extensión. Abre un menú con los enlaces a `profile.dotrino.com`
  (abrir, crear, adoptar, iniciar sesión). Si la página le pasa `.identity`, el menú
  lista además los perfiles del dispositivo para cambiar, y el botón muestra el avatar
  del activo. Antes de abrirse emite `dotrino-profile` (cancelable).

## Uso

Vanilla:

```html
<!-- OJO: por CDN va SIEMPRE con `+esm`, no con `/src/index.js`. Este paquete
     importa @dotrino/nav, /support, /profile y /identity por su nombre, y un
     especificador desnudo NO resuelve en el navegador ("Failed to resolve module
     specifier"). `+esm` los reescribe a URLs del CDN. Por npm no aplica: el
     bundler los resuelve solo. -->
<script type="module" src="https://cdn.jsdelivr.net/npm/@dotrino/topbar@0.9/+esm"></script>

<dotrino-topbar brand="Mi App" icon="/icon.svg"
  support-repo="imdotrino/mi-app"
  support-discord="https://discord.gg/D648uq7cth"
  profile>
  <!-- (opcional) botones de acción de tu app -->
  <button>Nueva</button>
</dotrino-topbar>
```

Vue 3 / Vite (npm):

```js
import '@dotrino/topbar'
```
```html
<dotrino-topbar brand="Mi App" icon="/icon.svg" :avatar="avatar" profile
  @dotrino-profile="openMyProfile" @dotrino-lang="e => lang = e.detail.lang">
  <button @click="nueva">Nueva</button>
</dotrino-topbar>
```

## Atributos

| Atributo | Qué hace |
|---|---|
| `brand` | nombre de la marca |
| `icon` | URL del icono de marca |
| `brand-href` | destino al pulsar la marca (default `./`) |
| `lang` | `es` \| `en` \| `auto` (default `auto`); persiste y refleja `document.documentElement.lang` |
| `home` | fallback de "volver" (default `https://dotrino.com`) |
| `no-back` | oculta el chevron de volver |
| `no-lang` | oculta el toggle de idioma |
| `theme` | muestra el **sol/luna** que elige claro u oscuro con `@dotrino/theme` (la app importa `@dotrino/theme/theme.css`). Sin elección, sigue al sistema; emite `dotrino-theme` |
| `profile` | muestra el botón de perfil (§6.1). Funciona sin `.identity`: el menú sale con los enlaces y sin la lista de perfiles |
| `profile-href` | a dónde lleva «Abrir mi perfil» (default `https://profile.dotrino.com/`) |
| `profile-new-href` | ídem para «Crear perfil» |
| `profile-adopt-href` | ídem para «Adoptar un perfil» |
| `profile-login-href` | ídem para «Iniciar sesión» (entrar con usuario y contraseña en un equipo prestado; default `https://profile.dotrino.com/login`) |
| `profile-vault-href` | a dónde lleva «Enlazar a mi bóveda» / «Volver a enlazar» del estado del respaldo (default `https://profile.dotrino.com/vault`) |
| `profile-target` | `_blank` para que esas cuatro abran en otra pestaña (popup de extensión) |
| `avatar` | data-URI del avatar del perfil activo (si falta: silueta) |
| `support-href` | URL de support (default `https://ko-fi.com/dotrino`) |
| `support-repo` | repo para el botón "reportar" del support |
| `support-discord` | invitación de Discord del support |
| `support-contact` | pasa `contact` a `<dotrino-support>` |
| `support-no-count` | pasa `no-count`: la moneda no registra la apertura en el store compartido. Para apps que **no hablan con ningún dominio de Dotrino** (las que corren en la máquina del usuario) |
| `no-support` | oculta la moneda de support |
| `no-net` | oculta el botón de estadísticas de red |

## Cuentas con mensajes sin leer (`.waiting`)

`topbar.waiting = ['p1a2b3c4']` (el `id` de `identity.listProfiles()`) pone un círculo en esas
cuentas del menú, y otro en el avatar si alguna no es la abierta. Qué cuenta tiene algo lo sabe la
app; con Web Push, `waitingAccounts()` de `@dotrino/proxy-client` dice a cuáles les sonó el timbre.

## El estado del respaldo (`.store`)

Pásale a la barra el almacén de la app (`@dotrino/store` ≥ 0.11, ya conectado) y el
botón de perfil lleva un punto con el estado del respaldo en la bóveda:

| Punto | Qué significa |
|---|---|
| verde | respaldado, nada pendiente |
| ámbar | sincronizando o con cambios subiendo |
| gris | solo en este navegador (el perfil no está enlazado a una bóveda) |
| rojo | no se respalda: la bóveda rechaza a este aparato, lo echaron, o falla la copia |

Al abrir el menú, arriba sale qué pasa, cuántos cambios faltan y la única acción que lo
arregla («Volver a enlazar» o «Reintentar»). Con bóveda, el botón está siempre (desde 0.19.0):
«Sincronizar ahora» trae en el momento lo que cambiaste en otro aparato, sin esperar a la
próxima pasada. La app que muestra esos datos escucha `store.on('vault', e => e.changed)` para
repintar.

```js
const store = await Store.connect({ identity })
document.querySelector('dotrino-topbar').store = store
```

Existe porque un navegador pasó 12 días sin respaldar nada (la bóveda lo rechazaba) y el
único aviso estaba dentro de los ajustes de una app: se perdieron datos.

## Estadísticas de red

Si la página tiene un cliente del transporte conectado (`@dotrino/proxy-client` ≥ 0.28.0),
la barra enseña un botón de **red** (dos flechas). Abre un modal con:

- el proxio al que está conectado, su estado y todo lo que pasó por él (↓ recibido / ↑ enviado);
- **cada conexión** con otro aparato (identicon si se sabe su llave), por dónde va ahora
  —**Proxy**, **WebRTC directo**, **WebRTC por TURN**, o *Proxy · negociando WebRTC*— y
  sus bytes, desglosados por el camino por el que pasaron de verdad.

Se refresca cada segundo mientras está abierto. **La app no cablea nada**: el pilar apunta
sus clientes en un registro de la página (`Symbol.for('dotrino.transports')`) y el topbar lo
lee de ahí, sin importar el pilar. Sin cliente, no hay botón. Prueba manual:
`test/net.html` (servir `/mnt/sda1/Dotrino` y abrir `/dotrino-topbar/test/net.html`).

## Eventos (bubbles, composed)

- `dotrino-lang` → `{ lang }` al cambiar de idioma
- `dotrino-profile` → al pulsar el botón de perfil

## Slot

El slot por defecto son los **botones de acción de tu app** (van al medio, entre
la marca y las acciones estándar).

## Temas

Variables CSS en el host: `--dotrino-topbar-bg`, `--dotrino-topbar-border`,
`--dotrino-topbar-text`, `--dotrino-topbar-muted`, `--dotrino-topbar-accent`.

Licencia MIT.
