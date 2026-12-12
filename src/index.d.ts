/**
 * <dotrino-topbar> — barra superior estándar del ecosistema.
 *
 * Slots: `brand` (marca a medida), default (acciones al medio), `end`
 * (controles extra en el cluster derecho).
 * Parts: bar, back, brand, brand-icon, brand-name, mid, actions, lang,
 * lang-btn, theme, profile, coin.
 * Atributo `theme`: sol/luna que elige claro u oscuro con @dotrino/theme (la app importa
 * `@dotrino/theme/theme.css`); emite `dotrino-theme`.
 * Vars de tema: --dotrino-topbar-{bg,border,text,muted,accent,pad,gap,font}.
 *
 * Perfil (§6.1): el botón despliega el MENÚ de perfiles —los de este aparato, «Abrir mi
 * perfil», «Crear perfil», «Adoptar un perfil» y «Iniciar sesión»/«Salir»—, y esas
 * opciones NAVEGAN a `profile.dotrino.com` (o a donde digan los atributos
 * `profile-*-href`). El topbar NO abre ningún modal: el de tu propio perfil se quitó
 * porque duplicaba esa página. Pásale `identity` y `reputation` (propiedades JS) para que
 * pueda listar los perfiles, pintar el avatar del activo y ofrecer «Salir».
 */
export class DotrinoTopbar extends HTMLElement {
  /** Idioma activo ('es' | 'en'). */
  readonly lang: 'es' | 'en'
  /** Cambia el idioma, persiste y emite 'dotrino-lang'. */
  setLang(l: 'es' | 'en'): void
  /** Instancia de @dotrino/identity (Identity.connect()). Habilita el menú de perfiles. */
  identity: any
  /** Instancia de @dotrino/reputation (createVaultReputation(id)). */
  reputation: any
  /**
   * El almacén de la app (@dotrino/store ≥ 0.11, ya conectado). Con él, el botón de perfil
   * lleva un punto con el estado del respaldo en la bóveda (verde respaldado, ámbar
   * subiendo, gris solo en este navegador, rojo no se respalda) y el menú dice qué pasa y
   * cómo arreglarlo.
   */
  store: any
  /**
   * Las cuentas con algo sin leer, por el `id` que da `identity.listProfiles()` (0.20.0): un círculo
   * en cada una del menú, y otro en el avatar si alguna no es la abierta.
   */
  get waiting(): string[]
  set waiting(ids: Iterable<string> | null | undefined)
  /** CSS vars --ccp-* para tematizar la tarjeta de perfil (opcional). */
  profileTheme: Record<string, string> | null
  /** Lleva a la página del perfil propio (`profile.dotrino.com` o `profile-href`). */
  openMyProfile(): void
}

declare global {
  interface HTMLElementTagNameMap {
    'dotrino-topbar': DotrinoTopbar
  }
  interface HTMLElementEventMap {
    'dotrino-lang': CustomEvent<{ lang: 'es' | 'en' }>
    'dotrino-theme': CustomEvent<{ theme: 'light' | 'dark' }>
    'dotrino-profile': CustomEvent<void>
    'dotrino-profile-name': CustomEvent<{ pubkey: string; name: string }>
    'dotrino-profile-close': CustomEvent<void>
  }
}
