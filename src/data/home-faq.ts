/**
 * Preguntas de la home nueva ("caos → orden"), en español.
 *
 * Viven aquí porque las consumen dos lugares que NO pueden divergir: el
 * acordeón visible (`components/home/CaosHome.astro`) y el JSON-LD de FAQ de
 * `page-templates/Home.astro`. Si el texto visible y el estructurado difieren,
 * Google trata los datos como engañosos.
 *
 * Regla de la marca: sin precios, sin plazos de entrega; la única cifra de
 * tiempo es la respuesta en menos de 48 horas, y la única garantía es que el
 * error nuestro no se cobra.
 */
export const HOME_FAQ = [
  { q: '¿Cuánto cuesta?', a: 'Cada proyecto se cotiza según lo que necesites. Cuéntanos tu caso y te decimos.' },
  { q: '¿En cuánto tiempo me responden?', a: 'En menos de 48 horas.' },
  { q: '¿El código es mío?', a: 'Sí. El hosting y el dominio quedan a tu nombre.' },
  { q: '¿Y si algo falla?', a: 'Si el error es culpa nuestra, corregirlo no se cobra.' },
  { q: '¿Trabajan con negocios chicos?', a: 'Sí. Es para quien más lo necesita.' },
  { q: '¿Tengo que saber de tecnología?', a: 'No. Tú cuentas el problema y nosotros lo resolvemos.' },
];
