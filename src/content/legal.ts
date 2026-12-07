// Legal pages: /legal/privacidad, /legal/terminos, /legal/cookies.
//
// VERIFY: fill `entity` (anything left null shows as "[completar: …]") and have
// a lawyer review the texts for your country before publishing.

import { site } from './site'

export const entity = {
  brand: 'ikoodev',
  /** Registered name of the person or company behind ikoodev. */
  legalName: null as string | null,
  /** Tax ID (RUC, NIT, RFC, CUIT…). */
  taxId: null as string | null,
  address: null as string | null,
  /** Country whose law applies and whose data-protection authority is competent. */
  country: null as string | null,
  email: site.contactEmail,
  updated: '26 de noviembre de 2026',
}

const pending = (what: string) => `[completar: ${what}]`
const legalName = () => entity.legalName ?? pending('razón social')
const taxId = () => entity.taxId ?? pending('número de identificación fiscal')
const address = () => entity.address ?? pending('dirección')
const country = () => entity.country ?? pending('país')

export type LegalBlock = string | { list: readonly string[] }
export type LegalSection = { heading: string; blocks: readonly LegalBlock[] }
export type LegalDoc = { slug: 'privacidad' | 'terminos' | 'cookies'; title: string; summary: string; sections: readonly LegalSection[] }

export const legalDocs: readonly LegalDoc[] = [
  {
    slug: 'privacidad',
    title: 'Política de privacidad',
    summary: 'Qué datos recogemos cuando nos escribes o agendas una reunión, para qué los usamos y cómo ejercer tus derechos.',
    sections: [
      {
        heading: 'Quién es responsable de tus datos',
        blocks: [
          `${legalName()} (en adelante, ${entity.brand}), con identificación fiscal ${taxId()} y domicilio en ${address()}, ${country()}.`,
          `Para cualquier asunto sobre tus datos escríbenos a ${entity.email}.`,
        ],
      },
      {
        heading: 'Qué datos recogemos',
        blocks: [
          'Solo los que nos das tú:',
          {
            list: [
              'Al solicitar una reunión: nombre, correo, empresa (opcional), tipo de reunión, día y hora propuestos y la descripción de tu proyecto.',
              'Al escribirnos por correo: tu dirección y lo que incluyas en el mensaje.',
              'Si llegamos a trabajar juntos: los datos necesarios para la propuesta, el contrato y la facturación.',
            ],
          },
          'Las solicitudes de reunión se guardan en una base de datos de nuestro propio servidor, a la que solo accede el equipo de ikoodev.',
          'No usamos herramientas de analítica, publicidad ni seguimiento en este sitio. El servidor puede registrar datos técnicos mínimos (como la dirección IP y el navegador) por seguridad, durante un tiempo limitado.',
          'Para pintar el cielo de la portada según tu hora y tu clima, la página envía a nuestro servidor solo la zona horaria de tu dispositivo (por ejemplo, America/Lima). El servidor pregunta el clima a MET Norway (el instituto meteorológico de Noruega) con las coordenadas de la ciudad principal de esa zona, nunca las tuyas. No te pedimos tu ubicación y no guardamos esa consulta.',
        ],
      },
      {
        heading: 'Para qué los usamos',
        blocks: [
          {
            list: [
              'Responder tu solicitud y coordinar la reunión.',
              'Preparar una propuesta si nos la pides.',
              'Prestar los servicios que contrates y cumplir obligaciones legales y fiscales.',
            ],
          },
          'No tomamos decisiones automatizadas sobre ti ni te enviaremos publicidad sin tu permiso expreso.',
        ],
      },
      {
        heading: 'Base legal',
        blocks: [
          'Tu consentimiento, que das al enviar el formulario y que puedes retirar cuando quieras; las medidas previas a un contrato que tú solicitas; y, cuando trabajamos juntos, la ejecución del contrato y el cumplimiento de obligaciones legales.',
        ],
      },
      {
        heading: 'Cuánto tiempo los guardamos',
        blocks: [
          'Las solicitudes que no terminan en un proyecto se eliminan como máximo 12 meses después del último contacto. Los datos de clientes se conservan mientras dure la relación y, después, durante los plazos que exija la ley.',
        ],
      },
      {
        heading: 'Con quién los compartimos',
        blocks: [
          'No vendemos ni alquilamos tus datos. Solo los tratan, por cuenta nuestra, los proveedores que necesitamos para operar:',
          {
            list: [
              'El proveedor de correo electrónico con el que recibimos y respondemos tus mensajes.',
              'El proveedor de hosting del sitio.',
              'La herramienta de videollamada que usemos para la reunión, al enviarte la invitación.',
            ],
          },
          'También podemos comunicarlos a autoridades cuando una ley lo exija.',
        ],
      },
      {
        heading: 'Transferencias internacionales',
        blocks: [
          'Algunos de esos proveedores pueden almacenar datos en servidores fuera de tu país. Elegimos proveedores que ofrecen garantías adecuadas de protección.',
        ],
      },
      {
        heading: 'Tus derechos',
        blocks: [
          `Puedes pedir acceso a tus datos, corregirlos, eliminarlos, oponerte a su uso, solicitar su portabilidad o retirar tu consentimiento escribiendo a ${entity.email}. Respondemos dentro de los plazos que fija la ley.`,
          `Si crees que no hemos atendido bien tu pedido, puedes presentar un reclamo ante la autoridad de protección de datos de ${country()}.`,
        ],
      },
      {
        heading: 'Seguridad',
        blocks: ['Aplicamos medidas técnicas y organizativas razonables para proteger tus datos frente a accesos no autorizados, pérdida o alteración.'],
      },
      {
        heading: 'Menores de edad',
        blocks: ['Este sitio no está dirigido a menores. Las mentorías con menores de edad requieren la autorización de su madre, padre o tutor.'],
      },
      {
        heading: 'Cambios en esta política',
        blocks: ['Si cambiamos esta política, publicaremos la nueva versión en esta página con su fecha de actualización.'],
      },
    ],
  },
  {
    slug: 'terminos',
    title: 'Términos y condiciones',
    summary: 'Las reglas para usar este sitio, agendar reuniones y conocer cómo trabajamos.',
    sections: [
      {
        heading: 'Sobre este sitio',
        blocks: [
          `Este sitio presenta los servicios de desarrollo, tutoriales y asesoría de ${entity.brand}, operado por ${legalName()} (${taxId()}). Al usarlo aceptas estos términos.`,
        ],
      },
      {
        heading: 'Uso del sitio',
        blocks: [
          'Puedes navegar, compartir enlaces y contactarnos libremente. No está permitido intentar vulnerar la seguridad del sitio, interferir con su funcionamiento ni usarlo para fines ilegales.',
        ],
      },
      {
        heading: 'Agendar reuniones',
        blocks: [
          'Enviar el formulario es una solicitud: la reunión queda agendada cuando te la confirmamos por correo con el enlace o el lugar.',
          {
            list: [
              'Si necesitas reprogramar o cancelar, avísanos con al menos 24 horas de anticipación.',
              'La duración y, si lo tiene, el costo de cada sesión se confirman por escrito antes de la reunión.',
            ],
          },
        ],
      },
      {
        heading: 'Servicios',
        blocks: [
          'La información de este sitio es orientativa y no constituye una oferta vinculante. Cada proyecto se rige por una propuesta o contrato escrito que define alcance, precio, plazos, entregables y propiedad del código.',
        ],
      },
      {
        heading: 'Portafolio',
        blocks: [
          'Los proyectos que mostramos se publican con autorización de sus clientes; algunos datos pueden estar anonimizados. Las marcas y logotipos de terceros pertenecen a sus respectivos dueños.',
        ],
      },
      {
        heading: 'Propiedad intelectual',
        blocks: [
          `Los textos, diseños, el logotipo y los tutoriales de este sitio pertenecen a ${entity.brand}.`,
          'Salvo que un tutorial indique otra licencia, puedes usar sus fragmentos de código en tus propios proyectos, personales o comerciales. No puedes republicar los tutoriales completos como propios.',
        ],
      },
      {
        heading: 'Enlaces a terceros',
        blocks: ['Podemos enlazar sitios de terceros. No controlamos su contenido ni sus políticas, y no somos responsables de ellos.'],
      },
      {
        heading: 'Responsabilidad',
        blocks: [
          'Cuidamos que la información sea correcta y que el sitio esté disponible, pero no podemos garantizar que esté libre de errores o interrupciones. Los tutoriales tienen fines educativos; revisa y prueba el código antes de usarlo en producción.',
        ],
      },
      {
        heading: 'Ley aplicable',
        blocks: [`Estos términos se rigen por las leyes de ${country()}. Cualquier controversia se resolverá ante los tribunales competentes de ese país.`],
      },
      {
        heading: 'Contacto',
        blocks: [`Escríbenos a ${entity.email}.`],
      },
    ],
  },
  {
    slug: 'cookies',
    title: 'Política de cookies',
    summary: 'Qué guarda este sitio en tu navegador. Spoiler: casi nada.',
    sections: [
      {
        heading: 'Qué son las cookies',
        blocks: ['Pequeños archivos que un sitio guarda en tu navegador para recordar información entre visitas.'],
      },
      {
        heading: 'Qué usamos',
        blocks: [
          'Este sitio no instala cookies propias de analítica, publicidad ni seguimiento, y no usa el almacenamiento del navegador para crear perfiles. Por eso no te mostramos un banner de cookies.',
        ],
      },
      {
        heading: 'Contenido de terceros',
        blocks: [
          'Si en el futuro insertamos contenido de otros servicios (por ejemplo videos, calendarios o mapas), esos servicios pueden usar sus propias cookies. Lo indicaremos aquí y te pediremos consentimiento cuando corresponda.',
        ],
      },
      {
        heading: 'Cómo gestionarlas',
        blocks: ['Puedes ver y borrar las cookies desde la configuración de tu navegador (Chrome, Firefox, Safari o Edge), en la sección de privacidad.'],
      },
      {
        heading: 'Cambios',
        blocks: ['Si esto cambia, actualizaremos esta página y su fecha.'],
      },
    ],
  },
]
