import { Injectable, computed, signal } from '@angular/core';
import {
  CatalogEntry,
  FeaturedGuide,
  Product,
  ProductFamily,
} from '../../../shared/models/product.model';

/**
 * Familias que agrupan varios productos (módulos) en una sola tarjeta del catálogo. Un producto
 * entra en una familia con `familySlug`; el orden de los módulos es el de `PRODUCTS`.
 */
const PRODUCT_FAMILIES: ProductFamily[] = [
  {
    slug: 'odoo-erp',
    name: 'Odoo ERP',
    shortDescription:
      'Recursos Humanos en Odoo: un manual por módulo, de la contratación al día a día.',
    tagline: 'Odoo 18 Community · desarrollos propios de Estevez.Jor',
    brandColor: '#714b67',
    kicker: 'Recursos Humanos',
    iconUrl: 'products/odoo-icon.svg',
    logoUrl: 'products/odoo-erp.png',
    logoWidth: 648,
    logoHeight: 228,
  },
];

const PRODUCTS: Product[] = [
  {
    slug: 'vigiliner',
    brandColor: '#2563eb',
    kicker: 'Rastreo GPS de flotillas',
    iconUrl: 'products/vigiliner-icon.png',
    name: 'Vigiliner',
    shortDescription:
      'Rastreo GPS de flotillas en tiempo real: mapa, geocercas, alertas y reportes.',
    status: 'disponible',
    statusLabel: 'Versión 1.0.0',
    logoUrl: 'products/vigiliner.png',
    logoWidth: 333,
    logoHeight: 351,
    functionalDoc: [
      {
        title: '¿Qué es Vigiliner?',
        paragraphs: [
          'Vigiliner es una plataforma SaaS de control y rastreo vehicular en tiempo real, con soporte multiempresa (multi-tenant): cada empresa cliente administra su propia flota, conductores y usuarios de forma aislada.',
        ],
      },
      {
        title: 'Roles de usuario',
        items: [
          'Super Administrador: administra la plataforma completa — todas las empresas clientes, usuarios globales, inventario de hardware GPS y líneas SIM, catálogos del sistema y el mapa global de todas las unidades.',
          'Admin de empresa: administra la flota, los conductores y los usuarios de su propia empresa.',
          'Monitorista: rol operativo de seguimiento dentro de una empresa — ve el mapa, las unidades (solo lectura) y reportes, pero no los módulos de gestión.',
          'Cliente visualización: rol de solo lectura, limitado al mapa de la empresa, sin poder enviar comandos remotos.',
        ],
      },
      {
        title: 'Módulos del panel de empresa',
        items: [
          'Dashboard: resumen operativo — unidades totales, en línea, conductores, km recorridos hoy y alertas, más actividad reciente de la flota.',
          'Mapa General: rastreo en tiempo real de las unidades en mapa, con lista filtrable por placa o conductor y panel de detalle por unidad (velocidad, batería, señal, dirección aproximada, datos del vehículo, posición y rumbo).',
          'Unidades: listado y gestión de la flota (placa, tipo, modelo, conductor asignado, empresa operadora, estatus operativo, estado GPS, última señal).',
          'Conductores: alta y gestión de choferes, separados en Internos (empleados) y Externos (terceros/subcontratados).',
          'Usuarios: invitación y gestión de accesos de la empresa por rol.',
          'Geocercas: dibujo de polígonos sobre el mapa y asignación a unidades, con alertas configurables de entrada y/o salida.',
          'Incidencias: registro de eventos operativos (siniestro, exceso de velocidad, falla mecánica, robo, otro) con severidad, estado y evidencia adjunta.',
          'Alertas: bandeja de eventos críticos detectados automáticamente sobre la flota.',
          'Reportes: velocidad y detención por unidad, con gráfica, KPIs y exportación a PDF.',
        ],
      },
      {
        title: 'Acciones remotas sobre una unidad',
        paragraphs: [
          'Desde el detalle de una unidad en el Mapa General se pueden enviar comandos directos al dispositivo GPS instalado en el vehículo:',
        ],
        items: [
          'Desactivar / Activar unidad (según el estado real del motor)',
          'Activar alarma',
          'Solicitar posición',
          'Reiniciar dispositivo',
        ],
      },
      {
        title: 'Panel de Super Administrador',
        items: [
          'Consola ejecutiva: KPIs globales (empresas activas, unidades totales, GPS instalados, usuarios totales) y crecimiento de la plataforma.',
          'Empresas: alta, edición, suspensión y baja de empresas clientes, con detalle de usuarios y unidades por empresa y su plan.',
          'Usuarios: todos los usuarios de la plataforma y de cada empresa cliente.',
          'Unidades: flota consolidada de todas las empresas.',
          'Dispositivos GPS: inventario de hardware rastreador y su asignación a unidades.',
          'Teléfonos/SIM: inventario de líneas asignables a los dispositivos GPS.',
          'Mapa Global: mapa en tiempo real de todas las unidades de todas las empresas, filtrable por empresa y estado.',
          'Reportes: velocidad y detención, e historial de comandos remotos, a nivel de toda la plataforma.',
          'Configuración: catálogos de tipos de unidad, condiciones de unidad y modelos GPS usados en los formularios de alta.',
        ],
      },
    ],
    technicalDoc: [
      {
        title: 'Arquitectura general',
        paragraphs: [
          'Aplicación web (SPA) desplegada en Cloudflare Workers, con un backend/API propio que alimenta el frontend y recibe telemetría de los dispositivos GPS instalados en las unidades.',
        ],
        screenshots: [
          {
            src: 'products/vigiliner/technical/arquitectura-general.png',
            width: 1347,
            height: 567,
            alt: 'Diagrama comparativo de arquitectura: la actual (Angular 8, backend Express con Mongo para trazabilidad GPS y MySQL para datos generales, más un panel admin en Codeigniter) y la nueva propuesta (frontend React, backend as a service con Supabase sobre Postgres)',
          },
        ],
      },
      {
        title: 'Multi-tenancy y roles (RBAC)',
        paragraphs: [
          'El modelo de datos aísla la información por empresa (tenant): unidades, conductores y usuarios pertenecen a una o más empresas, salvo el rol Super Admin, que tiene visión y gestión cross-tenant. El rol se valida con políticas RLS en Postgres, no solo en el cliente.',
        ],
        items: [
          'super_admin (plataforma)',
          'company_admin (por tenant)',
          'monitor (por tenant, lectura + acciones remotas)',
          'viewer (por tenant, solo lectura)',
        ],
      },
      {
        title: 'Multi-empresa y empresa operadora',
        paragraphs: [
          'Un usuario company_admin o monitor puede pertenecer a más de una empresa (tabla company_members); en ese caso las tablas de Unidades y Conductores muestran una columna adicional "Empresa".',
          'Una unidad puede pertenecer a una empresa (propietaria) y ser operada por otra (préstamo o arrendamiento entre empresas): la operadora obtiene visibilidad y gestión completa (mapa, conductores, incidencias) sin que se transfiera la propiedad.',
        ],
      },
      {
        title: 'Entidades de datos principales',
        items: [
          'Empresa (tenant): nombre, plan (ej. Enterprise), estado, fecha de creación, conteo de unidades/usuarios/admins.',
          'Usuario: nombre, correo, rol, empresa(s) asociada(s), estado (activo/desactivado).',
          'Unidad (vehículo): nombre, placa, tipo, marca, modelo, año, número de serie, kilometraje, conductor asignado, empresa propietaria/operadora, estatus operativo, estado GPS, última señal, posición (lat/long), rumbo, velocidad, señal.',
          'Conductor: nombre, foto, teléfono, email, licencia y vigencia, unidad asignada, tipo (interno/externo), activo.',
          'Dispositivo GPS: modelo (catálogo, ej. Queclink GV55W), IMEI, línea SIM asociada, batería, estado (asignado/disponible/retirado).',
          'Teléfono/SIM: número, ICCID, compañía, plan, estado — reutilizable entre dispositivos GPS.',
          'Geocerca: nombre, color, polígono, alertas de entrada/salida, unidades asignadas.',
          'Incidencia: título, tipo, severidad, unidad, conductor, estado, descripción, evidencia.',
          'Comando remoto (remote_commands): unidad, tipo de comando, estado (pending/sent/acknowledged/failed/timeout), operador que lo emitió, timestamps.',
        ],
      },
      {
        title: 'Integración con hardware GPS',
        paragraphs: [
          'Cada unidad se vincula a un dispositivo GPS físico (modelos Queclink, catalogados en Configuración) con línea SIM propia. El backend recibe telemetría (posición, velocidad, batería, señal, estado del motor) y expone comandos remotos hacia el dispositivo: desactivar/activar unidad, activar alarma, solicitar posición y reiniciar. El botón de encendido/apagado de motor es un toggle que refleja la telemetría real reportada por el GPS, no solo el último comando enviado desde la app.',
        ],
      },
      {
        title: 'Tiempo real',
        paragraphs: [
          'El Mapa General y el Mapa Global muestran actualización en vivo ("LIVE") de posición y estado de las unidades vía Supabase Realtime (postgres_changes).',
        ],
      },
      {
        title: 'Soft delete',
        paragraphs: [
          'Las entidades principales (empresas, unidades, conductores) nunca se borran físicamente: se marcan con `deleted_at` (o el estado `retired` en GPS/SIM) y dejan de listarse, pero su historial se conserva. Al eliminar, la app libera las referencias que la entidad sostenía (unidad → libera su GPS asignado; conductor → libera su unidad).',
        ],
      },
      {
        title: 'Estado actual del MVP',
        statusItems: [
          { label: 'Autenticación', tone: 'done' },
          { label: 'Dashboard', tone: 'done' },
          { label: 'Mapa en tiempo real', tone: 'done' },
          { label: 'Unidades', tone: 'done' },
          { label: 'Conductores', text: 'Internos y externos.', tone: 'done' },
          { label: 'Usuarios y roles', tone: 'done' },
          {
            label: 'Panel de Super Admin',
            text: 'Empresas, usuarios, unidades, GPS, teléfonos, mapa global, catálogos.',
            tone: 'done',
          },
          { label: 'Geocercas', text: 'Editor de polígonos con alertas de entrada/salida.', tone: 'done' },
          { label: 'Incidencias y Alertas', tone: 'done' },
          {
            label: 'Reportes',
            text: 'Velocidad y detención, e historial de comandos remotos.',
            tone: 'done',
          },
          {
            label: 'Multi-empresa y empresa operadora',
            text: 'Recién incorporado — un usuario o unidad puede asociarse a más de una empresa.',
            tone: 'partial',
          },
        ],
      },
    ],
    manualOverview: {
      roleColumns: ['Super Admin', 'Admin de empresa', 'Monitorista', 'Cliente visualización'],
      rows: [
        { capability: 'Dashboard', values: ['Global (toda la plataforma)', 'De su empresa', '—', '—'] },
        { capability: 'Mapa en vivo', values: ['Global (todas las empresas)', 'De su empresa', 'De su empresa', 'De su empresa'] },
        { capability: 'Unidades', values: ['Gestión global', 'Gestión completa', 'Solo lectura', '—'] },
        { capability: 'Conductores', values: ['—', 'Gestión completa', '—', '—'] },
        { capability: 'Usuarios', values: ['Gestión global', 'De su empresa', '—', '—'] },
        { capability: 'Geocercas', values: ['—', 'Gestión completa', '—', '—'] },
        { capability: 'Incidencias', values: ['—', 'Gestión completa', 'Crear y editar las propias', '—'] },
        { capability: 'Alertas', values: ['—', 'Solo lectura', '—', '—'] },
        { capability: 'Reportes de velocidad', values: ['Global', 'De su empresa', 'De su empresa', '—'] },
        { capability: 'Historial de comandos', values: ['Global', '—', '—', '—'] },
        { capability: 'Configuración (catálogos)', values: ['Gestión completa', '—', '—', '—'] },
        { capability: 'Acciones remotas al GPS', values: ['Sí', 'Sí', 'Sí', 'No'] },
        { capability: 'Mi perfil', values: ['Sí', 'Sí', 'Sí', 'Sí'] },
      ],
    },
    manualCommonSteps: [
      {
        title: 'Mi perfil',
        description: [
          'Disponible para cualquier rol desde el avatar en la esquina superior derecha. Tiene dos pestañas: "General" (foto, nombre completo, teléfono; el correo no es editable ahí — hay que pedirle el cambio al administrador) y "Seguridad" (cambio de contraseña y cierre de todas las sesiones activas).',
        ],
        businessRules: [
          'Para cambiar la contraseña hay que volver a escribir la contraseña actual — la app revalida las credenciales antes de aceptar la nueva.',
          '"Cerrar todas las sesiones" cierra la sesión en todos los dispositivos, incluido el actual — hay que volver a iniciar sesión después.',
        ],
        pendingScreenshots: true,
      },
    ],
    userManual: [
      {
        id: 'super-admin',
        name: 'Super Administrador',
        summary:
          'Gestiona la plataforma completa: todas las empresas clientes, sus usuarios, la flota consolidada, el inventario de hardware (GPS y SIM), los reportes globales y los catálogos del sistema. Accede desde /super tras iniciar sesión con una cuenta con rol Super Admin.',
        steps: [
          {
            title: 'Panel principal (Dashboard)',
            description: [
              'Al iniciar sesión se muestra la Consola Ejecutiva con los indicadores clave de toda la plataforma: empresas activas, unidades totales, GPS instalados y usuarios totales, además de una gráfica de crecimiento de los últimos 6 meses y el listado de empresas principales.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/01-dashboard.jpg',
                width: 1568,
                height: 713,
                alt: 'Consola Ejecutiva del Super Admin con KPIs globales y gráfica de crecimiento de la plataforma',
              },
            ],
          },
          {
            title: 'Mapa Global',
            description: [
              'Vista en tiempo real de todas las unidades de todas las empresas sobre el mapa, con el mismo panel lateral "Live Tracking" (unidades en operación) que usa el Admin de empresa en su Mapa General. Permite filtrar por empresa y por estado, y muestra cuántas unidades están en línea del total.',
            ],
            businessRules: [
              'El filtro de empresa afecta tanto los marcadores del mapa como los contadores del panel — no son dos vistas independientes.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/02-mapa-global.jpg',
                width: 1568,
                height: 713,
                alt: 'Mapa Global con las unidades de todas las empresas agrupadas por zona',
              },
            ],
          },
          {
            title: 'Empresas',
            description: [
              'Listado de las empresas clientes (tenants) de la plataforma, con su plan, cantidad de unidades y usuarios, administradores, fecha de alta y estado. Desde aquí se da de alta una nueva empresa con el botón "Nueva empresa".',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/03-empresas.jpg',
                width: 1568,
                height: 713,
                alt: 'Listado de empresas clientes con plan, unidades, usuarios y estado',
              },
            ],
          },
          {
            title: 'Usuarios de la plataforma',
            description: [
              'Muestra todos los usuarios de todas las empresas, con su rol y la empresa a la que pertenecen. El botón "Invitar usuario" envía un correo para que la persona invitada defina su propia contraseña.',
              'Cada usuario tiene un menú de acciones: ver detalle, editar, asignar qué unidades puede visualizar, desactivar su acceso temporalmente o revocarlo por completo.',
            ],
            businessRules: [
              'Desactivar el acceso de un usuario cierra su sesión automáticamente la próxima vez que intente usar la app, con un aviso — no hace falta esperar a que expire el token.',
              'Si el enlace de invitación no funciona ("Auth session missing" o similar), probablemente un escáner de seguridad del correo lo abrió primero (frecuente en Outlook/Hotmail) y lo invalidó — pídele a la persona que use "¿Olvidaste tu contraseña?" en el login para generar uno nuevo.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/04-usuarios.jpg',
                width: 1568,
                height: 713,
                alt: 'Listado de usuarios de la plataforma con su rol y empresa',
              },
              {
                src: 'products/vigiliner/manual/super-admin/05-usuarios-menu-acciones.jpg',
                width: 1568,
                height: 713,
                alt: 'Menú de acciones sobre un usuario: ver detalle, editar, asignar unidades visibles, desactivar o revocar acceso',
              },
            ],
          },
          {
            title: 'Unidades (flota global)',
            description: [
              'Listado consolidado de la flota de todas las empresas: placa, tipo, modelo, empresa propietaria, empresa operadora (si aplica), conductor asignado, estatus operativo, estado del GPS y última señal recibida.',
              'Al hacer clic en una unidad se abre un panel de detalle con tres pestañas — General, GPS y Teléfono — donde se gestionan sus datos, el dispositivo GPS vinculado (modelo, IMEI, SIM) y la posibilidad de asignar o quitar el GPS.',
            ],
            businessRules: [
              'Eliminar una unidad es un soft delete: deja de listarse pero su historial se conserva, y libera automáticamente el GPS y el conductor que tuviera asignados.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/06-unidades.jpg',
                width: 1568,
                height: 713,
                alt: 'Listado global de unidades de todas las empresas',
              },
              {
                src: 'products/vigiliner/manual/super-admin/07-unidad-detalle-general.jpg',
                width: 1568,
                height: 713,
                alt: 'Panel de detalle de una unidad, pestaña General: marca, modelo, año, placa y conductor',
              },
              {
                src: 'products/vigiliner/manual/super-admin/08-unidad-detalle-gps.jpg',
                width: 1568,
                height: 713,
                alt: 'Panel de detalle de una unidad, pestaña GPS: dispositivo vinculado, modelo, IMEI y SIM',
              },
            ],
          },
          {
            title: 'Dispositivos GPS',
            description: [
              'Inventario de hardware rastreador (modelos Queclink): modelo, IMEI, línea SIM asociada, batería, y la unidad a la que está asignado cada dispositivo, o si está disponible para asignar.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/09-dispositivos-gps.jpg',
                width: 1483,
                height: 812,
                alt: 'Inventario de dispositivos GPS con su IMEI, teléfono, unidad asignada, batería y estado',
              },
            ],
          },
          {
            title: 'Teléfonos / SIM',
            description: [
              'Inventario de líneas telefónicas/SIM asignables a los dispositivos GPS, con su ICCID, compañía y plan.',
            ],
            businessRules: ['Un teléfono/SIM es reutilizable: se puede desvincular de un GPS y reasignar a otro más adelante.'],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/10-telefonos.jpg',
                width: 1483,
                height: 812,
                alt: 'Inventario de teléfonos y líneas SIM asignables a dispositivos GPS',
              },
            ],
          },
          {
            title: 'Reportes',
            description: [
              'Velocidad y detención: el mismo reporte que usan Admin de empresa y Monitorista, pero con selector de unidades de todas las empresas.',
              'Historial de comandos: auditoría de las acciones remotas enviadas a cualquier unidad — qué comando, cuándo, si el dispositivo lo confirmó, y qué operador lo envió.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/12-reportes-velocidad-datos.jpg',
                width: 1536,
                height: 784,
                alt: 'Reporte de velocidad y detención con KPIs (distancia, paradas, velocidad máxima y promedio)',
              },
              {
                src: 'products/vigiliner/manual/super-admin/13-historial-comandos.jpg',
                width: 1536,
                height: 784,
                alt: 'Historial de comandos remotos por unidad y rango de fechas',
              },
            ],
          },
          {
            title: 'Configuración (catálogos)',
            description: [
              'Tres catálogos alimentan los selectores del resto de la app: Tipos de unidad (con su prefijo de nomenclatura, ej. "ECO"), Condiciones de unidad (estatus operativo) y Modelos GPS (marca + modelo). Cada fila muestra cuántas unidades o dispositivos usan ese valor.',
            ],
            businessRules: [
              'El valor de un catálogo no se puede editar después de creado — solo desactivar o eliminar si ya no está en uso. Esto evita romper referencias históricas de unidades/dispositivos que ya lo usan.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/super-admin/14-config-tipos-unidad.jpg',
                width: 1536,
                height: 784,
                alt: 'Catálogo de tipos de unidad con etiqueta, prefijo y cantidad de unidades',
              },
              {
                src: 'products/vigiliner/manual/super-admin/15-config-condiciones-unidad.jpg',
                width: 1536,
                height: 784,
                alt: 'Catálogo de condiciones/estatus operativo de unidad',
              },
              {
                src: 'products/vigiliner/manual/super-admin/16-config-modelos-gps.jpg',
                width: 1536,
                height: 784,
                alt: 'Catálogo de modelos de dispositivo GPS por marca',
              },
            ],
          },
        ],
      },
      {
        id: 'company-admin',
        name: 'Admin de empresa',
        summary:
          'Administra la flota, los conductores y los usuarios de su propia empresa. Es el rol de uso diario más común: accede desde /app tras iniciar sesión con una cuenta con rol Admin de empresa.',
        steps: [
          {
            title: 'Panel principal (Dashboard)',
            description: [
              'Resumen operativo de la flota de la empresa: unidades totales, unidades en línea, conductores, kilómetros estimados recorridos hoy y alertas activas.',
              'Incluye la distribución de actividad de la flota (activas/en ruta, en reposo, offline), el listado de unidades activas en ese momento y las alertas recientes.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/01-dashboard.jpg',
                width: 1568,
                height: 713,
                alt: 'Dashboard del Admin de empresa con KPIs de la flota y actividad reciente',
              },
            ],
          },
          {
            title: 'Mapa General',
            description: [
              'Rastreo en tiempo real de las unidades de la empresa. La lista lateral "Live Tracking" es buscable por unidad, placa o conductor y muestra el estado (activa/inactiva/offline) y la velocidad de cada una.',
              'Al seleccionar una unidad se abre un panel de detalle con velocidad, señal, dirección aproximada (geocodificación inversa de la posición), Street View, conductor, tipo de unidad, última señal, kilometraje, latitud/longitud y rumbo.',
            ],
            businessRules: [
              'Una unidad muestra el badge "Exceso de velocidad" cuando supera el límite configurado, y "Motor bloqueado" cuando el comando de apagado de motor sigue activo.',
              'El buscador de la lista puede ignorar el filtro de estado activo para permitir una búsqueda global — si no encuentras una unidad, revisa que no esté oculta por el filtro de estado.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/02-mapa-general.jpg',
                width: 1512,
                height: 772,
                alt: 'Mapa General con el rastreo en tiempo real de las unidades de la empresa',
              },
              {
                src: 'products/vigiliner/manual/company-admin/03-mapa-detalle-unidad.jpg',
                width: 1568,
                height: 713,
                alt: 'Panel de detalle de una unidad en el mapa con velocidad, batería, señal y Street View',
              },
            ],
          },
          {
            title: 'Acciones remotas sobre una unidad',
            description: [
              'Desde el panel de detalle de una unidad se pueden enviar comandos directos a su dispositivo GPS: Desactivar/Activar unidad, Activar alarma, Solicitar posición y Reiniciar dispositivo.',
              'Cada comando pasa por los estados "Enviando" → "En ruta" → "Confirmado" / "Falló" / "Sin confirmar", y el resultado aparece como notificación (toast) y como una insignia temporal sobre el botón.',
            ],
            businessRules: [
              'El botón de encendido es un interruptor: muestra "Desactivar Unidad" o "Activar Unidad" según lo que reporta ahora mismo el GPS (telemetría real), no solo el último comando enviado desde la app.',
              'Si intentas desactivar una unidad que está en movimiento, el sistema pide una confirmación reforzada (escribir para confirmar) y advierte del riesgo de accidente antes de continuar.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/monitor/03-acciones-remotas.jpg',
                width: 1568,
                height: 713,
                alt: 'Sección Acciones remotas del panel de detalle: desactivar unidad, activar alarma, solicitar posición y reiniciar dispositivo',
              },
            ],
          },
          {
            title: 'Unidades',
            description: [
              'Listado y gestión de la flota propia de la empresa: placa, tipo, modelo, conductor asignado, estatus operativo, estado del GPS y última señal. Las columnas admiten orden por cualquier encabezado y paginan de 10 en 10.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/04-unidades.jpg',
                width: 1568,
                height: 713,
                alt: 'Listado de unidades de la empresa',
              },
            ],
          },
          {
            title: 'Conductores',
            description: [
              'Los conductores se dividen en dos listados independientes: Internos (choferes empleados de la flota) y Externos (terceros/subcontratados), con los mismos campos y controles en ambos.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/05-conductores.jpg',
                width: 1483,
                height: 812,
                alt: 'Listado de conductores internos con licencia, vigencia y unidad asignada',
              },
              {
                src: 'products/vigiliner/manual/company-admin/05b-conductores-externos.jpg',
                width: 1512,
                height: 772,
                alt: 'Listado vacío de conductores externos, con botón para dar de alta el primero',
              },
            ],
          },
          {
            title: 'Usuarios',
            description: [
              'Gestión de los accesos de la empresa: invitar nuevos usuarios y asignarles un rol — Admin de empresa, Monitorista o Cliente visualización. La persona invitada recibe un correo para definir su propia contraseña.',
            ],
            businessRules: [
              'Si el enlace de invitación falla, es probable que un escáner de seguridad del correo (Outlook/Hotmail) lo haya abierto primero e invalidado — usa "¿Olvidaste tu contraseña?" para generar uno nuevo en vez de reenviar la misma invitación.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/06-usuarios.jpg',
                width: 1568,
                height: 713,
                alt: 'Listado de usuarios de la empresa con su rol',
              },
            ],
          },
          {
            title: 'Geocercas',
            description: [
              'Editor de zonas geográficas: se dibuja un polígono directamente sobre el mapa, se le da nombre, color y se activan alertas de entrada y/o salida. Desde el detalle de cada geocerca se asignan las unidades que se van a vigilar en esa zona.',
            ],
            businessRules: [
              'El polígono necesita al menos 3 puntos y sus bordes no pueden cruzarse entre sí — la app rechaza el guardado con un mensaje de error si el trazo es inválido.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/07-geocercas.jpg',
                width: 1512,
                height: 772,
                alt: 'Listado de geocercas con el mapa de la empresa',
              },
              {
                src: 'products/vigiliner/manual/company-admin/07b-geocercas-detalle.jpg',
                width: 1512,
                height: 772,
                alt: 'Detalle de una geocerca con su polígono dibujado y la unidad asignada',
              },
            ],
          },
          {
            title: 'Incidencias',
            description: [
              'Registro de eventos operativos de la flota: siniestro, exceso de velocidad, falla mecánica, robo u otro, con severidad (baja/media/alta/crítica), estado (abierta/en proceso/cerrada), evidencia adjunta y exportación a CSV.',
            ],
            businessRules: [
              'Admin de empresa y Super Admin tienen CRUD completo. El Monitorista puede crear incidencias y editar únicamente las que él mismo registró — no puede eliminarlas. El rol Cliente visualización no tiene acceso a este módulo.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/08-incidencias.jpg',
                width: 1568,
                height: 713,
                alt: 'Módulo de Incidencias con filtros por tipo, severidad y estado',
              },
            ],
          },
          {
            title: 'Alertas',
            description: [
              'Bandeja de eventos críticos detectados automáticamente sobre la flota de la empresa, con severidad y unidad asociada.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/09-alertas.jpg',
                width: 1568,
                height: 713,
                alt: 'Bandeja de alertas críticas detectadas automáticamente',
              },
            ],
          },
          {
            title: 'Reportes — Velocidad y detención',
            description: [
              'Selecciona una unidad y un rango de fecha/hora (presets de 3 h, 24 h, 7 días o 1 mes, o un rango personalizado) y genera un reporte con distancia recorrida, número de paradas, tiempo detenido, velocidad máxima y promedio, más una gráfica de velocidad donde las paradas se resaltan como zonas sombreadas. El reporte se puede exportar a PDF.',
            ],
            businessRules: ['Una sola consulta cubre como máximo 30 días; si pides un rango mayor, la app lo recorta automáticamente y lo avisa.'],
            screenshots: [
              {
                src: 'products/vigiliner/manual/company-admin/10-reportes.jpg',
                width: 1483,
                height: 812,
                alt: 'Reporte de velocidad y detención con gráfica y zonas de paradas resaltadas',
              },
              {
                src: 'products/vigiliner/manual/company-admin/10b-reportes-kpis.jpg',
                width: 1483,
                height: 812,
                alt: 'KPIs del reporte: distancia recorrida, paradas, tiempo detenido, velocidad máxima y promedio',
              },
            ],
          },
        ],
      },
      {
        id: 'monitor',
        name: 'Monitorista',
        summary:
          'Rol operativo de seguimiento dentro de una empresa: ve el Mapa General, las Unidades (solo lectura) y los Reportes de velocidad y detención, pero no tiene Dashboard ni acceso a Conductores, Usuarios, Geocercas, Incidencias o Alertas.',
        steps: [
          {
            title: 'Mapa General',
            description: [
              'Es la sección donde entra por defecto al iniciar sesión: rastreo en tiempo real de las unidades de la empresa, con la misma lista buscable por unidad, placa o conductor que usa el Admin de empresa.',
            ],
            pendingScreenshots: true,
          },
          {
            title: 'Unidades (solo lectura)',
            description: [
              'Mismo listado que ve el Admin de empresa (placa, tipo, modelo, conductor, estatus operativo, estado GPS, última señal), pero sin botones de crear, editar ni eliminar.',
            ],
            pendingScreenshots: true,
          },
          {
            title: 'Detalle de una unidad',
            description: [
              'Al seleccionar una unidad se abre el mismo panel de detalle que ve el Admin de empresa: velocidad, señal, dirección aproximada, Street View, conductor, tipo, última señal, kilometraje y posición.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/monitor/02-detalle-unidad.jpg',
                width: 1568,
                height: 713,
                alt: 'Panel de detalle de una unidad visto por el Monitorista, con velocidad, batería y señal',
              },
            ],
          },
          {
            title: 'Acciones remotas sobre una unidad',
            description: [
              'A diferencia de lo que sugiere su nombre, el rol Monitorista no es puramente de solo lectura: desde el panel de detalle puede enviar comandos remotos al dispositivo GPS de la unidad — desactivar/activar la unidad, activar la alarma, solicitar posición inmediata o reiniciar el dispositivo.',
            ],
            screenshots: [
              {
                src: 'products/vigiliner/manual/monitor/03-acciones-remotas.jpg',
                width: 1568,
                height: 713,
                alt: 'Sección Acciones remotas del panel de detalle: desactivar unidad, activar alarma, solicitar posición y reiniciar dispositivo',
              },
            ],
          },
          {
            title: 'Reportes — Velocidad y detención',
            description: [
              'Mismo reporte de velocidad y paradas que usa el Admin de empresa, con el mismo selector de unidad y rango de fechas.',
            ],
            pendingScreenshots: true,
          },
        ],
      },
      {
        id: 'viewer',
        name: 'Cliente visualización',
        summary:
          'Rol de solo lectura puro: ve únicamente el Mapa General de su empresa. No tiene ningún otro módulo en el menú y, a diferencia del Monitorista, no puede enviar comandos remotos aunque abra el detalle de una unidad.',
        steps: [
          {
            title: 'Mapa General (solo lectura)',
            description: [
              'Única sección disponible para este rol: rastreo en tiempo real de las unidades de la empresa y su panel de detalle, sin la sección "Acciones remotas" — el botón de comandos ni siquiera se muestra para este rol.',
            ],
            pendingScreenshots: true,
          },
        ],
      },
    ],
    manualGuides: [
      {
        id: 'alta-empresa',
        title: 'Dar de alta una empresa',
        role: 'Super Administrador',
        summary: 'Crear una nueva empresa cliente (tenant) en la plataforma.',
        steps: [
          {
            title: 'Abrir el formulario',
            description:
              'En Empresas (o desde el botón "Nueva empresa" del Dashboard), haz clic en "Nueva empresa". Solo se pide el nombre; el tipo de cuenta y el logo se pueden completar ahí mismo o después.',
            screenshot: {
              src: 'products/vigiliner/manual/crud/empresa-nueva.jpg',
              width: 1483,
              height: 812,
              alt: 'Formulario Nueva empresa: logo, nombre y tipo de cuenta',
            },
          },
          {
            title: 'Completar y crear',
            description:
              'Escribe el nombre de la empresa, elige el tipo de cuenta y presiona "Crear empresa". A partir de ahí ya puedes invitar usuarios y dar de alta unidades para esa empresa.',
          },
        ],
      },
      {
        id: 'alta-usuario',
        title: 'Invitar un usuario',
        role: 'Super Administrador y Admin de empresa',
        summary: 'Dar acceso a una persona nueva asignándole un rol.',
        steps: [
          {
            title: 'Abrir "Invitar usuario"',
            description:
              'Desde Usuarios, presiona "Invitar usuario". Completa nombre completo, correo y selecciona el rol (Admin de empresa, Monitorista o Cliente visualización; el Super Admin puede además crear otro Super Admin).',
          },
          {
            title: 'Enviar la invitación',
            description:
              'Al confirmar, Vigiliner envía un correo a esa dirección para que la persona defina su propia contraseña — tú nunca ves ni defines esa contraseña.',
          },
          {
            title: 'Si el enlace no funciona',
            description:
              'Un escáner de seguridad del correo (frecuente en Outlook/Hotmail) puede abrir el enlace antes que la persona y dejarlo inválido. En ese caso no reenvíes la misma invitación — pide que use "¿Olvidaste tu contraseña?" en la pantalla de inicio de sesión, que genera un enlace nuevo aunque la cuenta ya exista.',
          },
        ],
      },
      {
        id: 'alta-unidad',
        featuredLabel: 'Dar de alta una unidad',
        title: 'Dar de alta una unidad',
        role: 'Super Administrador',
        summary: 'Registrar un vehículo y, opcionalmente, vincularle GPS y teléfono en el mismo asistente.',
        steps: [
          {
            title: 'Paso 1 — Datos básicos',
            description:
              'En Unidades, presiona "Nueva unidad". Solo el nombre es obligatorio — el resto se puede completar más adelante. Elige la empresa propietaria y, si otra empresa va a operar la unidad en préstamo o arrendamiento, indica la "Empresa operadora". Completa tipo, marca, modelo, año, placa y estatus operativo, y presiona "Crear y continuar".',
            screenshot: {
              src: 'products/vigiliner/manual/crud/unidad-paso1-datos.jpg',
              width: 1483,
              height: 812,
              alt: 'Asistente de nueva unidad, paso 1: datos básicos y empresa operadora',
            },
          },
          {
            title: 'Paso 2 — Vincular GPS',
            description:
              'Elige entre "GPS existente" (seleccionar un dispositivo disponible del inventario) o "GPS nuevo" (dar de alta un dispositivo con su modelo e IMEI en el momento). También puedes presionar "Omitir por ahora" y vincularlo después desde la pestaña GPS del detalle de la unidad.',
            screenshot: {
              src: 'products/vigiliner/manual/crud/unidad-paso2-gps-existente.jpg',
              width: 1483,
              height: 812,
              alt: 'Asistente de nueva unidad, paso 2: elegir un GPS existente del inventario',
            },
          },
          {
            title: 'Paso 3 — Vincular teléfono/SIM',
            description:
              'Solo disponible si ya vinculaste un GPS en el paso anterior — el teléfono/SIM siempre se asigna a través de un dispositivo GPS, nunca directo a la unidad.',
            screenshot: {
              src: 'products/vigiliner/manual/crud/unidad-paso3-telefono.jpg',
              width: 1483,
              height: 812,
              alt: 'Asistente de nueva unidad, paso 3: aviso de que primero hay que vincular un GPS',
            },
          },
        ],
      },
      {
        id: 'alta-gps',
        title: 'Dar de alta un dispositivo GPS',
        role: 'Super Administrador',
        summary: 'Registrar un rastreador GPS en el inventario, con o sin SIM.',
        steps: [
          {
            title: 'Completar el formulario',
            description:
              'En Dispositivos GPS, presiona "Nuevo dispositivo". Selecciona el modelo (catálogo de Configuración) y escribe el IMEI. Puedes dejarlo sin SIM y asignarla más adelante — la SIM (teléfono) es reutilizable entre dispositivos.',
            screenshot: {
              src: 'products/vigiliner/manual/crud/gps-nuevo.jpg',
              width: 1483,
              height: 812,
              alt: 'Formulario Nuevo dispositivo GPS: modelo, IMEI y teléfono/SIM opcional',
            },
          },
        ],
      },
      {
        id: 'alta-telefono',
        title: 'Dar de alta un teléfono / línea SIM',
        role: 'Super Administrador',
        summary: 'Registrar una línea para asignarla luego a un dispositivo GPS.',
        steps: [
          {
            title: 'Completar el formulario',
            description:
              'En Teléfonos, presiona "Nuevo teléfono". Completa número, ICCID de la SIM, compañía, plan y estado. La SIM queda disponible para asignarse a cualquier dispositivo GPS.',
            screenshot: {
              src: 'products/vigiliner/manual/crud/telefono-nuevo.jpg',
              width: 1483,
              height: 812,
              alt: 'Formulario Nuevo teléfono: número, ICCID, compañía, estado y plan',
            },
          },
        ],
      },
      {
        id: 'alta-conductor',
        title: 'Dar de alta un conductor',
        role: 'Admin de empresa',
        summary: 'Registrar un chofer interno o externo y, si corresponde, asignarle una unidad.',
        steps: [
          {
            title: 'Elegir Internos o Externos',
            description:
              'Ve a Conductores → Internos (empleados de la flota) o Externos (terceros/subcontratados) según corresponda, y presiona "Nuevo conductor".',
          },
          {
            title: 'Completar el formulario',
            description:
              'Foto opcional, nombre completo (único campo obligatorio), teléfono, email, licencia y su fecha de vencimiento, unidad a asignar y notas. El interruptor "Activo" controla si puede operar unidades.',
            screenshot: {
              src: 'products/vigiliner/manual/crud/conductor-nuevo.jpg',
              width: 1483,
              height: 812,
              alt: 'Formulario Nuevo conductor: foto, nombre, teléfono, licencia y unidad asignada',
            },
          },
        ],
      },
      {
        id: 'alta-geocerca',
        title: 'Crear una geocerca',
        role: 'Admin de empresa',
        summary: 'Definir una zona en el mapa y configurar sus alertas.',
        steps: [
          {
            title: 'Dibujar el polígono',
            description:
              'En Geocercas, presiona "Nueva". El mapa entra en modo dibujo: haz clic para ir añadiendo puntos y doble clic para cerrar el polígono (mínimo 3 puntos, y los bordes no pueden cruzarse entre sí).',
            screenshot: {
              src: 'products/vigiliner/manual/crud/geocerca-nueva.jpg',
              width: 1483,
              height: 812,
              alt: 'Modo de dibujo de una nueva geocerca, con el panel de nombre, color y alertas',
            },
          },
          {
            title: 'Configurar y guardar',
            description:
              'Dale un nombre, color y descripción opcional, activa "Alertar al entrar" y/o "Alertar al salir" según lo que quieras vigilar, y guarda. Después podrás asignarle las unidades a monitorear desde su detalle.',
          },
        ],
      },
      {
        id: 'alta-incidencia',
        title: 'Registrar una incidencia',
        role: 'Admin de empresa (Monitorista puede crear y editar las propias)',
        summary: 'Documentar un evento operativo de la flota.',
        steps: [
          {
            title: 'Completar el formulario',
            description:
              'En Incidencias, presiona "Registrar incidencia". El título es obligatorio; elige tipo (siniestro, exceso de velocidad, falla mecánica, robo, otro), severidad, unidad y conductor involucrados, estado y una descripción. La evidencia (fotos/documentos) se adjunta desde el mismo formulario.',
            screenshot: {
              src: 'products/vigiliner/manual/crud/incidencia-nueva.jpg',
              width: 1483,
              height: 812,
              alt: 'Formulario Registrar incidencia: título, tipo, severidad, unidad, conductor y estado',
            },
          },
        ],
      },
    ],
  },
  {
    slug: 'odoo-reclutamiento',
    familySlug: 'odoo-erp',
    moduleName: 'Reclutamiento',
    moduleSummary:
      'De la requisición de personal a la contratación: vacantes, pipeline de postulantes, pruebas y checklist de documentos.',
    moduleIcon: 'user-plus',
    moduleStage: 'Contratación',
    name: 'Odoo ERP · Reclutamiento',
    shortDescription: 'Documentación funcional y técnica del módulo de Reclutamiento en el ERP Odoo de Estevez.Jor.',
    status: 'disponible',
    statusLabel: 'Manual disponible',
    logoUrl: 'products/odoo-erp.png',
    logoWidth: 648,
    logoHeight: 228,
    functionalDoc: [
      {
        title: '¿Qué es este módulo?',
        summary:
          'Es donde la empresa organiza todo para contratar a alguien: desde que un área lo pide hasta que la persona firma su contrato.',
        callouts: [
          {
            kind: 'example',
            text: 'Logística necesita un chofer. El jefe del área levanta una requisición, su director la aprueba, Recursos Humanos publica la vacante y cada postulante avanza por entrevistas, prueba de manejo y examen médico hasta quedar contratado.',
          },
        ],
        paragraphs: [
          'Es el módulo de Reclutamiento de Odoo 18, ampliado con desarrollos propios de Estevez.Jor (paquete "Reclutamiento Estevez") para cubrir todo el proceso de contratación: desde que un área solicita cubrir una plaza (Requisición de Personal) hasta que el candidato firma contrato, pasando por entrevistas, pruebas psicométricas, prueba de manejo (para puestos operativos) y examen médico.',
          'Es parte de la documentación del ERP Odoo de Estevez.Jor en Estevez Academy — cada módulo (Reclutamiento, Empleados, y los que sigan como Asistencia o Nómina) tiene su propia tarjeta y manual independientes.',
        ],
      },
      {
        title: 'Roles de usuario',
        items: [
          'Solicitante: cualquier empleado con acceso al sistema puede levantar una Requisición de Personal para pedir cubrir una plaza (nueva, por reposición o por reemplazo de alguien específico).',
          'Aprobador (Director / Jefe inmediato del director): revisa y aprueba o rechaza las requisiciones en dos etapas antes de que se pueda abrir la vacante. Nadie puede aprobar su propia requisición.',
          'Reclutador: da seguimiento a las vacantes y postulantes — publica la vacante, agenda entrevistas, mueve a los candidatos por las etapas del proceso, gestiona su checklist de documentos y consulta el dashboard/reportes.',
          'Instructor de manejo: solo ve a los postulantes que están exactamente en la etapa "Prueba de Manejo" y captura ahí la evaluación práctica y teórica de manejo.',
          'Doctor: solo ve a los postulantes que están en la etapa "Examen Médico" y completa ahí la historia clínica del candidato.',
        ],
      },
      {
        title: 'Flujo general del proceso',
        summary: 'Primero se pide y se aprueba la plaza; solo después se publica la vacante y llegan candidatos.',
        callouts: [
          {
            kind: 'tip',
            text: 'Si una vacante no aparece para publicar, revisa que su requisición ya tenga las dos aprobaciones.',
          },
        ],
        paragraphs: [
          'El proceso arranca con una Requisición de Personal (petición formal de cubrir una plaza), no directamente con la vacante. Una vez aprobada la requisición en sus dos niveles de visto bueno, se puede abrir/publicar la vacante asociada al Puesto de trabajo; recién ahí empiezan a llegar o registrarse postulaciones.',
          'Cada postulación (Postulante) avanza por un pipeline de etapas configurables. Las etapas estándar del paquete de Estevez son, en orden: Nuevo → Primer Contacto → Primera Entrevista → Pruebas Psicométricas → Prueba de Manejo (solo puestos operativos/de manejo) → Examen Médico → Contratado, con la posibilidad de Rechazar al candidato en cualquier punto.',
        ],
      },
      {
        title: 'Documentos requeridos del postulante',
        paragraphs: [
          'Cada postulante tiene un checklist de documentos que se gestiona desde el botón "Documentos" en su ficha. El sistema marca en verde los que ya están adjuntos y en gris los pendientes, comparando el nombre del documento contra los archivos adjuntos reales.',
        ],
        items: [
          'Identificación y datos personales: INE (frente/reverso), CURP, Acta de Nacimiento, Comprobante de domicilio.',
          'Trayectoria y referencias: Currículum, Comprobante de estudios, Cartas de recomendación laboral y personal, Referencias personales/laborales.',
          'Seguridad social y fiscal: Comprobante de Número de Seguridad Social, Constancia de semanas cotizadas IMSS, Constancia de situación fiscal (SAT), Carta de retención Infonavit, Carta de retención FONACOT, Cuenta bancaria.',
          'Evaluaciones del proceso: Prueba Psicométrica, Evidencia de prueba de manejo, Historia Clínica, Licencia de conducir.',
          'Trámite administrativo: Solicitud de empleo, Cuestionario de salud, Anexo G — Aviso de Privacidad de Candidatos, Acuse de Kit de contratación.',
        ],
      },
      {
        title: 'Evaluaciones especiales',
        items: [
          'Prueba de manejo: aplica a puestos operativos con manejo de vehículo. Se evalúan 20 factores en tres bloques — Conocimiento e inspección del vehículo (10% del total), Destreza y habilidades de manejo (70%) y Comportamiento ante el tránsito (20%) — más un examen teórico enviado como encuesta al correo del candidato (10% adicional del puntaje final). Se aprueba con 70 puntos o más sobre 100; el formulario solo es editable mientras el candidato está exactamente en la etapa "Prueba de Manejo".',
          'Examen médico: mientras el postulante está en la etapa "Examen Médico", su ficha habilita un formulario extenso de historia clínica (antecedentes familiares y personales, tipo de vivienda, hábitos, etc.) que completa el Doctor asignado.',
        ],
      },
      {
        title: 'Dashboard e indicadores',
        paragraphs: [
          'El Dashboard de Reclutamiento resume, para un rango de fechas configurable, el desempeño del proceso completo: postulaciones totales, en progreso, preseleccionados, rechazados, contratados y vacantes abiertas, además de requisiciones pendientes de aprobar.',
        ],
        items: [
          'Eficiencia de contratación por reclutador: candidatos que superan la Primera Entrevista y llegan a contratación, por cada reclutador.',
          'Fuentes de reclutamiento: de dónde vienen los candidatos contratados y qué tan efectiva es cada fuente.',
          'Declinaciones y rechazos: en qué etapas se concentran las bajas del proceso, tanto por decisión del candidato como de la empresa.',
          'Embudo de reclutamiento por vacante: cuántos postulantes hay en cada etapa, filtrable por puesto de trabajo.',
        ],
      },
    ],
    technicalDoc: [
      {
        title: 'Arquitectura',
        paragraphs: [
          'Odoo 18.0 Community, desplegado con Docker Compose (Odoo + PostgreSQL 15 + pgAdmin). El módulo core `hr_recruitment` se extiende con el addon propio `hr_recruitment_estevez` (carpeta `custom_addons/`), sin modificar el core.',
        ],
      },
      {
        title: 'Modelo de datos',
        items: [
          'hr.job: puesto/vacante publicable. Puede vincularse a una hr.requisition que fue la que originó su apertura.',
          'hr.candidate / hr.applicant: Odoo 18 separa a la persona candidata (hr.candidate, sus datos de contacto y CV) de cada postulación puntual a una vacante (hr.applicant). Los desarrollos de Estevez extienden principalmente hr.applicant.',
          'hr.requisition (custom): la solicitud formal de cubrir una plaza. Guarda quién la pidió, a qué dirección/departamento/área pertenece el puesto, tipo de requisición (nueva creación, reposición, nueva vacante), motivo de vacante, rango de edad/experiencia/escolaridad deseados, y el equipo a asignar (cómputo, celular, uniformes, EPP, software).',
          'hr.requisition.uniform / hr.requisition.epp / hr.requisition.software / hr.requisition.tag (custom): catálogos many2many usados como checklist de equipo dentro de la requisición.',
          'hr.applicant.document (custom): una fila por documento requerido y por postulante; su campo `attached` se calcula comparando (por nombre normalizado) contra los ir.attachment reales del postulante.',
          'hr.applicant.stage.history (custom): bitácora de los cambios de etapa de cada postulante, para poder medir tiempos por etapa en el dashboard.',
          'hr.recruitment.stage: etapas del pipeline, identificadas por nombre (ej. "prueba de manejo", "primer contacto") — varias automatizaciones e reglas de seguridad las buscan por nombre (`ilike`), no por un campo técnico fijo, así que renombrar una etapa clave puede romper esas automatizaciones.',
        ],
      },
      {
        title: 'Flujo y estados de hr.requisition',
        paragraphs: [
          'Estados: Por Aprobar → En Curso (primera aprobación) → Aprobado (segunda aprobación) — o Rechazado en cualquiera de los dos pasos, con posibilidad de "Restablecer" una requisición aprobada o rechazada de vuelta a Por Aprobar. Al aprobar/rechazar/crear se publican notas en el chatter dirigidas al director de la dirección correspondiente y a su jefe inmediato.',
          'El asistente de captura tiene 3 pasos controlados por el campo `wizard_step` (especificaciones → datos del puesto → equipo), con validación server-side antes de avanzar de paso (p. ej. no se puede pasar del paso 1 sin elegir el "Tipo de Requisición").',
        ],
        screenshots: [
          {
            src: 'products/odoo/manual/solicitante/01-requisicion-paso1-especificaciones.jpg',
            width: 1568,
            height: 764,
            alt: 'Paso 1 del asistente de Requisición de Personal: datos del solicitante y tipo de requisición',
            markers: [
              { x: 24.2, y: 45, label: 'Datos del solicitante: se llenan solos' },
              { x: 23.5, y: 62.6, label: 'Elige el Tipo de Requisición' },
              { x: 76, y: 72.9, label: 'Siguiente: pasa a la descripción del puesto' },
            ],
          },
        ],
      },
      {
        title: 'Automatizaciones (cron jobs)',
        paragraphs: [
          'Cuatro tareas programadas revisan, cada 24 h (48 h para prueba de manejo), si hay postulantes estancados en una etapa clave sin actividad futura agendada: Primer Contacto, Primera Entrevista, Pruebas Psicométricas y Prueba de Manejo. Al postulante estancado se le marca `kanban_state = blocked` (la banderita roja del kanban de Odoo) y se publica un comentario automático en su chatter avisando al reclutador. Si el postulante ya tiene una actividad futura programada, no se marca.',
          'Esta detección depende de que la etapa se llame exactamente (o contenga) el texto esperado — p. ej. "prueba de manejo" — así que renombrar etapas del pipeline sin avisar a sistemas puede desactivar silenciosamente esta alerta.',
        ],
      },
      {
        title: 'Seguridad y roles técnicos',
        items: [
          'hr.requisition no tiene un grupo de seguridad propio: cualquier usuario interno (base.group_user) puede crear y en teoría aprobar/rechazar cualquier requisición — el único control es de visibilidad de botones, no de permisos: los botones Aprobar/Confirmar/Rechazar se ocultan únicamente cuando el usuario conectado es el mismo que la solicitó (requestor_id == uid).',
          'group_hr_recruitment_own_manager ("Encargado: gestionar candidatos propios y sin reclutador asignado"): limita, vía reglas de registro, la vista de hr.applicant/hr.candidate a los propios más los que no tienen reclutador asignado.',
          'group_hr_recruitment_driving_test / group_driving_test_supervisor: acceso de solo lectura a hr.job y hr.recruitment.stage, y lectura/escritura a hr.applicant, restringido por regla de registro a `stage_id.name = \'Prueba de Manejo\'`.',
          'group_hr_recruitment_medical_exam ("Doctor"): acceso de solo lectura a hr.applicant, restringido por regla de registro a `stage_id.name = \'Examen Médico\'`.',
        ],
      },
      {
        title: 'Reportes',
        items: [
          'Informe de Examen Médico (hr_applicant_doctor_report): PDF de la historia clínica capturada para el postulante.',
          'Informe de Prueba de Manejo (hr_applicant_driving_test_report): PDF con la calificación por bloques y el resultado final (aprobado/reprobado) de la evaluación de manejo.',
          'Análisis de reclutamiento, Informe General e Informe General de Vacantes Ofertadas: reportes estándar de Odoo (pivote/gráfico) sobre postulaciones.',
        ],
        screenshots: [
          {
            src: 'products/odoo/manual/reclutador/05-analisis-reclutamiento.jpg',
            width: 1568,
            height: 764,
            alt: 'Reporte de Análisis de reclutamiento agrupado por puesto de trabajo y mes de creación',
          },
        ],
      },
      {
        title: 'Estado actual',
        statusItems: [
          { label: 'Pipeline de postulantes (Odoo estándar)', tone: 'done' },
          { label: 'Requisición de Personal', text: 'Alta, flujo de doble aprobación y publicación de vacante.', tone: 'done' },
          { label: 'Checklist de documentos del postulante', tone: 'done' },
          { label: 'Dashboard de Reclutamiento', tone: 'done' },
          {
            label: 'Prueba de manejo',
            text: 'Modelo, cálculo de calificación y reporte ya funcionan; falta cargar en este ambiente las etapas custom (Primer Contacto, Prueba de Manejo, etc.) para verlo con datos reales.',
            tone: 'partial',
          },
          { label: 'Examen médico (historia clínica)', text: 'Mismo pendiente que Prueba de manejo respecto a etapas custom.', tone: 'partial' },
        ],
      },
    ],
    manualOverview: {
      roleColumns: ['Solicitante', 'Aprobador', 'Reclutador', 'Instructor de manejo', 'Doctor'],
      rows: [
        { capability: 'Levantar una requisición', values: ['Sí', '—', 'Sí', '—', '—'] },
        { capability: 'Aprobar / rechazar requisición', values: ['No (la propia)', 'Sí', 'Si no la solicitó', '—', '—'] },
        { capability: 'Publicar / cerrar una vacante', values: ['—', '—', 'Sí (requisición aprobada)', '—', '—'] },
        { capability: 'Ver postulantes', values: ['—', '—', 'Todos', 'Solo en Prueba de Manejo', 'Solo en Examen Médico'] },
        { capability: 'Mover de etapa / rechazar postulante', values: ['—', '—', 'Sí', '—', '—'] },
        { capability: 'Gestionar checklist de documentos', values: ['—', '—', 'Sí', '—', '—'] },
        { capability: 'Capturar prueba de manejo', values: ['—', '—', '—', 'Sí', '—'] },
        { capability: 'Capturar historia clínica', values: ['—', '—', '—', '—', 'Sí'] },
        { capability: 'Dashboard y reportes', values: ['—', '—', 'Sí', '—', '—'] },
      ],
    },
    userManual: [
      {
        id: 'solicitante',
        name: 'Solicitante',
        summary:
          'Cualquier empleado con acceso al ERP puede levantar una Requisición de Personal para pedir que se cubra una plaza. No hace falta un rol especial: el control real está en la aprobación, no en quién puede pedir.',
        steps: [
          {
            title: 'Crear una requisición',
            summary: 'Llenas un formulario de 3 pasos para pedir que contraten a alguien en tu área.',
            fields: [
              {
                name: 'Tipo de Requisición',
                what: 'Elige si es un puesto nuevo, la reposición de alguien que se fue o una vacante que ya existía.',
                required: true,
              },
              {
                name: 'Solicitante',
                what: 'Se llena solo con tu usuario; no tienes que escribir nada.',
              },
              {
                name: 'Departamento y puesto',
                what: 'También se llenan solos con tus datos de empleado. Revísalos antes de seguir.',
              },
            ],
            callouts: [
              {
                kind: 'tip',
                text: 'Ten a la mano el nombre del puesto y cuántas personas necesitas: el paso 2 te lo va a pedir.',
              },
            ],
            description: [
              'Desde Reclutamiento → Requisición de Personal → Nuevo se abre un asistente de 3 pasos. El paso 1 (Especificaciones) pide el tipo de requisición: Puesto de nueva creación, Reposición de personal o Nueva vacante; los datos del solicitante (nombre, empresa, departamento, puesto) se completan solos con la sesión activa.',
            ],
            businessRules: [
              'No se puede avanzar de este paso sin elegir un "Tipo de Requisición" — el sistema lo bloquea con un mensaje de validación.',
              'Si el tipo es "Reposición de personal" hay que indicar a qué empleado se reemplaza; si el motivo de vacante es "Otro", hay que describirlo — ambos son obligatorios solo en esos casos.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/solicitante/01-requisicion-paso1-especificaciones.jpg',
                width: 1568,
                height: 764,
                alt: 'Paso 1 del asistente de Requisición de Personal, con el desplegable de Tipo de Requisición',
                markers: [
                  { x: 24.2, y: 45, label: 'Datos del solicitante: se llenan solos' },
                  { x: 23.5, y: 62.6, label: 'Elige el Tipo de Requisición' },
                  { x: 76, y: 72.9, label: 'Siguiente: pasa a la descripción del puesto' },
                ],
              },
            ],
          },
          {
            title: 'Describir el puesto requerido',
            description: [
              'El paso 2 pide el detalle del puesto a cubrir: dirección/departamento/área (en cascada, cada uno filtra al siguiente), puesto solicitado, número de vacantes, horario, género y rango de edad deseados, años de experiencia, funciones generales, escolaridad y el software que usará quien ocupe el puesto.',
            ],
            businessRules: [
              'El campo "Puesto Solicitado" solo muestra opciones una vez elegido el Departamento del Puesto — si aparece vacío, revisa que el departamento ya esté seleccionado.',
              'El rango de edad se valida al guardar: el mínimo no puede ser menor a 18, el máximo no puede superar 60, y el máximo debe ser mayor al mínimo.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/solicitante/02-requisicion-paso2-descripcion.jpg',
                width: 1568,
                height: 764,
                alt: 'Paso 2 del asistente: detalles del puesto e información general de la vacante',
                markers: [
                  { x: 24.6, y: 41.8, label: 'Dirección, departamento y área, en cascada' },
                  { x: 24.6, y: 59.4, label: 'Puesto solicitado (tras elegir departamento)' },
                  { x: 54.2, y: 58.9, label: 'Rango de edad: de 18 a 60 años' },
                  { x: 75.3, y: 96.3, label: 'Siguiente: equipo requerido' },
                ],
              },
            ],
          },
          {
            title: 'Equipo requerido y envío',
            description: [
              'El paso 3 pregunta si el puesto requiere equipo de cómputo o celular, y permite elegir uniformes, equipo de protección personal (EPP) y etiquetas de la requisición. Al terminar, la requisición queda en estado "Por Aprobar" y notifica automáticamente al director de la dirección correspondiente.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/solicitante/04-equipo-requerido.jpg',
                width: 1519,
                height: 784,
                alt: 'Paso 3 del asistente: equipo de cómputo, equipo celular, uniformes y EPP requeridos',
              },
            ],
          },
          {
            title: 'Dar seguimiento a mis requisiciones',
            description: [
              'El listado de Requisiciones muestra el estado de la vacante (Por Abrir / Abierta / Cerrada) y el estado de la requisición (Por Aprobar / En Curso / Rechazado / Aprobado) de un vistazo, por columnas.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/solicitante/03-requisiciones-lista.jpg',
                width: 1568,
                height: 764,
                alt: 'Listado de Requisiciones con el estado de vacante y de aprobación',
              },
            ],
          },
        ],
      },
      {
        id: 'aprobador',
        name: 'Aprobador (Director / Jefe inmediato)',
        summary:
          'Da el visto bueno a las requisiciones de su dirección en dos pasos antes de que se pueda abrir la vacante. El sistema le avisa por notificación interna cuando le toca actuar; nunca puede aprobar o rechazar una requisición que él mismo levantó.',
        steps: [
          {
            title: 'Primera aprobación',
            description: [
              'Al crearse una requisición, el director de esa dirección recibe una notificación. Desde el formulario o el listado, presiona "Aprobar": la requisición pasa a estado "En Curso" y se notifica automáticamente al jefe inmediato del director para la segunda aprobación.',
            ],
            businessRules: [
              'Los botones "Aprobar" y "Rechazar" solo se muestran si quien tiene la sesión abierta no es el solicitante de esa requisición — nadie puede aprobar su propia requisición.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/aprobador/01-primera-aprobacion.jpg',
                width: 1519,
                height: 784,
                alt: 'Requisición en estado Por Aprobar con los botones Aprobar y Rechazar visibles',
              },
            ],
          },
          {
            title: 'Confirmación final',
            description: [
              'Con la requisición "En Curso", el segundo aprobador presiona "Confirmar Aprobación": pasa a "Aprobado" y se notifica tanto al director como al solicitante original. Recién en este punto el Reclutador puede publicar la vacante.',
            ],
            businessRules: [
              'Rechazar es posible en cualquiera de los dos pasos con el botón "Rechazar"; se notifica al solicitante (y al director, si el rechazo ocurrió en el segundo paso).',
              'Una requisición Aprobada o Rechazada se puede regresar a "Por Aprobar" con "Restablecer" para volver a tramitarla desde cero.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/aprobador/02-confirmacion-final.jpg',
                width: 1519,
                height: 784,
                alt: 'Requisición en estado En Curso con el botón Confirmar Aprobación visible',
              },
            ],
          },
        ],
      },
      {
        id: 'reclutador',
        name: 'Reclutador',
        summary:
          'Da seguimiento operativo día a día al proceso: publica vacantes ya aprobadas, gestiona el pipeline de postulantes, su checklist de documentos, y consulta el dashboard y los reportes del área.',
        steps: [
          {
            title: 'Puestos de trabajo',
            description: [
              'Reclutamiento → Postulaciones → Por puestos de trabajo muestra cada vacante con su estado de publicación, postulaciones recibidas, plazas por cubrir y actividades atrasadas.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/reclutador/01-puestos-de-trabajo.jpg',
                width: 1568,
                height: 764,
                alt: 'Listado de puestos de trabajo con estado de publicación y postulaciones recibidas',
              },
            ],
          },
          {
            title: 'Pipeline de postulaciones',
            description: [
              'Todas las postulaciones se ven en un tablero kanban agrupado por etapa. Cada tarjeta muestra el candidato, el puesto al que aplica, su calificación (estrellas), etiquetas y el reclutador asignado; se arrastra de una columna a otra para avanzarlo de etapa.',
            ],
            businessRules: [
              'Un postulante que lleva demasiado tiempo sin actividad en Primer Contacto, Primera Entrevista, Pruebas Psicométricas o Prueba de Manejo se marca automáticamente con la bandera roja de "bloqueado" y recibe un comentario de recordatorio en su chatter — es la señal de que hay que revisar su caso.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/reclutador/02-postulaciones-kanban.jpg',
                width: 1568,
                height: 764,
                alt: 'Tablero kanban de postulaciones agrupado por etapa del proceso',
              },
            ],
          },
          {
            title: 'Ficha de un postulante y sus documentos',
            description: [
              'Al abrir un postulante se ve su información de contacto, el puesto, el reclutador y las etiquetas, con pestañas de Nota, Detalles (paquete salarial, fuente de reclutamiento) y Habilidades. Los botones superiores dan acceso directo a Reuniones, WhatsApp (si el candidato tiene teléfono) y al checklist de Documentos.',
            ],
            businessRules: [
              'El checklist de Documentos compara por nombre el documento contra los archivos adjuntos reales del postulante — subir un archivo con un nombre distinto al esperado no lo marcará como entregado.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/reclutador/03-postulante-detalle.jpg',
                width: 1568,
                height: 764,
                alt: 'Ficha de un postulante con los botones de Reuniones, WhatsApp y Documentos',
              },
            ],
          },
          {
            title: 'Dashboard de Reclutamiento',
            description: [
              'Panel ejecutivo con KPIs del rango de fechas seleccionado (postulaciones, en progreso, preseleccionados, rechazados, contratados, vacantes abiertas y requisiciones por aprobar), la eficiencia de contratación por reclutador, la efectividad por fuente de reclutamiento y el análisis de declinaciones/rechazos por etapa.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/reclutador/04-dashboard-reclutamiento.jpg',
                width: 1568,
                height: 764,
                alt: 'Dashboard de Reclutamiento con KPIs ejecutivos y gráfica de eficiencia por reclutador',
              },
            ],
          },
          {
            title: 'Reportes',
            description: [
              'Reportes → Análisis de reclutamiento abre un pivote/gráfico estándar de Odoo sobre las postulaciones (agrupable por puesto, etapa, mes, reclutador, etc.), además de los informes generales de vacantes ofertadas.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/reclutador/05-analisis-reclutamiento.jpg',
                width: 1568,
                height: 764,
                alt: 'Reporte de Análisis de reclutamiento por puesto y mes de creación',
              },
            ],
          },
        ],
      },
      {
        id: 'instructor-manejo',
        name: 'Instructor de manejo',
        summary:
          'Solo ve, en un menú dedicado, a los postulantes que están exactamente en la etapa "Prueba de Manejo". Ahí captura la evaluación práctica y envía el examen teórico.',
        steps: [
          {
            title: 'Evaluar la prueba práctica',
            description: [
              'El formulario de prueba de manejo pide tipo y número de licencia, número de unidad, y calificar del 1 al 5 veinte factores agrupados en tres bloques: Conocimiento e inspección del vehículo, Destreza y habilidades de manejo, y Comportamiento ante el tránsito. El sistema calcula el promedio de cada bloque y el resultado práctico ponderado automáticamente.',
            ],
            businessRules: [
              'El formulario solo es editable mientras el candidato está exactamente en la etapa "Prueba de Manejo" — si ya avanzó o fue regresado de etapa, se bloquea la edición.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/instructor-manejo/01-evaluar-prueba-practica.jpg',
                width: 1519,
                height: 784,
                alt: 'Formulario de Prueba de Manejo con el bloque Conocimiento, Inspección y Adaptación del Vehículo y su promedio',
              },
            ],
          },
          {
            title: 'Enviar el examen teórico',
            description: [
              'El botón "Enviar entrevista teórica" dispara por correo una encuesta ("Evaluación Teórica Prueba de Manejo") al candidato; su resultado se combina automáticamente con la parte práctica (10% teórico + 90% práctico) para dar la Calificación Final. Con 70 puntos o más el resultado es "Aprobado".',
            ],
            businessRules: ['El candidato necesita un correo electrónico registrado para poder enviarle el examen teórico.'],
            screenshots: [
              {
                src: 'products/odoo/manual/instructor-manejo/02-enviar-examen-teorico.jpg',
                width: 1519,
                height: 784,
                alt: 'Pestaña Prueba de Manejo con el botón Enviar Entrevista Teórica',
              },
            ],
          },
        ],
      },
      {
        id: 'doctor',
        name: 'Doctor',
        summary:
          'Solo ve a los postulantes que están en la etapa "Examen Médico" y completa ahí su historia clínica como parte del expediente de contratación.',
        steps: [
          {
            title: 'Capturar la historia clínica',
            description: [
              'Mientras el postulante está en "Examen Médico", su ficha habilita un formulario extenso: ficha de identificación, antecedentes heredofamiliares, antecedentes personales no patológicos (vivienda, hábitos, mascotas) y demás secciones clínicas, que alimentan el reporte de Examen Médico en PDF.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/doctor/01-historia-clinica.jpg',
                width: 1519,
                height: 784,
                alt: 'Pestaña Historia Clínica General con el resultado del examen médico y la ficha de identificación',
              },
            ],
          },
        ],
      },
    ],
    manualGuides: [
      {
        id: 'crear-requisicion',
        featuredLabel: 'Registrar una requisición',
        title: 'Registrar una requisición de personal',
        role: 'Solicitante (cualquier empleado)',
        summary: 'Pedir formalmente que se cubra una plaza, nueva o por reposición.',
        steps: [
          {
            title: 'Paso 1 — Especificaciones',
            description:
              'En Requisición de Personal, presiona "Nuevo" y elige el Tipo de Requisición (Puesto de nueva creación, Reposición de personal o Nueva vacante). Es el único campo obligatorio para poder avanzar.',
            screenshot: {
              src: 'products/odoo/manual/solicitante/01-requisicion-paso1-especificaciones.jpg',
              width: 1568,
              height: 764,
              alt: 'Paso 1 del asistente de nueva requisición: Tipo de Requisición',
              markers: [
                { x: 24.2, y: 45, label: 'Datos del solicitante: se llenan solos' },
                { x: 23.5, y: 62.6, label: 'Elige el Tipo de Requisición' },
                { x: 76, y: 72.9, label: 'Siguiente: pasa a la descripción del puesto' },
              ],
            },
          },
          {
            title: 'Paso 2 — Datos del puesto',
            description:
              'Completa dirección, departamento y área del puesto (en cascada), el puesto solicitado, número de vacantes, horario, perfil deseado (género, edad, experiencia, escolaridad) y las funciones generales.',
            screenshot: {
              src: 'products/odoo/manual/solicitante/02-requisicion-paso2-descripcion.jpg',
              width: 1568,
              height: 764,
              alt: 'Paso 2 del asistente de nueva requisición: datos del puesto requerido',
              markers: [
                { x: 24.6, y: 41.8, label: 'Dirección, departamento y área, en cascada' },
                { x: 24.6, y: 59.4, label: 'Puesto solicitado (tras elegir departamento)' },
                { x: 54.2, y: 58.9, label: 'Rango de edad: de 18 a 60 años' },
                { x: 75.3, y: 96.3, label: 'Siguiente: equipo requerido' },
              ],
            },
          },
          {
            title: 'Paso 3 — Equipo y envío',
            description:
              'Indica si necesita equipo de cómputo o celular, y selecciona uniformes/EPP si aplica. Al guardar, la requisición queda "Por Aprobar" y se notifica automáticamente al director correspondiente — no hace falta avisarle por fuera del sistema.',
          },
        ],
      },
      {
        id: 'publicar-vacante',
        title: 'Publicar una vacante ya aprobada',
        role: 'Reclutador',
        summary: 'Abrir al público una vacante cuya requisición ya tiene las dos aprobaciones.',
        steps: [
          {
            title: 'Verificar la aprobación',
            description:
              'Confirma en el listado de Requisiciones que el "Estado Requisición" sea Aprobado — no es posible publicar una vacante mientras esté Por Aprobar, En Curso o Rechazada.',
          },
          {
            title: 'Publicar',
            description:
              'Desde la requisición aprobada (o desde el puesto de trabajo vinculado), usa la acción de publicar vacante. Queda registrada la fecha de publicación y el puesto pasa a estado "Published" en el listado de Puestos de trabajo.',
          },
        ],
      },
    ],
  },
  {
    slug: 'odoo-empleados',
    familySlug: 'odoo-erp',
    moduleName: 'Empleados',
    moduleSummary:
      'Expediente completo del trabajador conforme a la ley mexicana: datos fiscales, contratos, vacaciones, actas y préstamos.',
    moduleIcon: 'identification',
    moduleStage: 'Expediente',
    name: 'Odoo ERP · Empleados',
    shortDescription: 'Documentación funcional y técnica del módulo de Empleados en el ERP Odoo de Estevez.Jor.',
    status: 'disponible',
    statusLabel: 'Manual disponible',
    logoUrl: 'products/odoo-erp.png',
    logoWidth: 648,
    logoHeight: 228,
    functionalDoc: [
      {
        title: '¿Qué es este módulo?',
        paragraphs: [
          'Es el módulo de Empleados de Odoo, ampliado por Estevez.Jor para llevar el expediente completo de cada trabajador conforme a la legislación laboral mexicana: datos personales y fiscales (RFC, CURP, NSS), estructura organizacional propia, contratos, vacaciones calculadas según la Ley Federal del Trabajo, actas administrativas, préstamos/anticipos y el ciclo de alta-cambios-baja.',
          'Cuando un postulante de Reclutamiento es contratado, se convierte en Empleado: conserva el mismo checklist de documentos y continúa su historial en este módulo.',
        ],
      },
      {
        title: 'Roles de usuario',
        items: [
          'Empleado (autoservicio): cualquier trabajador con usuario en el sistema. Ve su propia ficha, currículum y habilidades, y desde la app "Tiempo personal" solicita vacaciones o permisos y consulta sus periodos disponibles.',
          'Encargado de RRHH: administra el expediente completo de todos los empleados — altas, bajas, cambios de puesto, contratos, actas administrativas, préstamos, vacaciones y la estructura organizacional (Direcciones, Áreas, Puestos).',
          'Jefe directo / Aprobador: desde la app "Tiempo personal" (menú Gestión) aprueba o rechaza las solicitudes de vacaciones y permisos de la gente a su cargo.',
        ],
      },
      {
        title: 'Organización de la empresa',
        paragraphs: [
          'La jerarquía organizacional tiene un nivel adicional frente al Odoo estándar: Dirección (con un Director) → Departamento → Área (con un Coordinador) → Puesto de trabajo → Empleado. Cada Área puede tener además un Puesto de trabajo asociado.',
        ],
      },
      {
        title: 'Datos del expediente',
        paragraphs: [
          'El nombre del empleado se compone de tres campos separados (Nombres, Apellido Paterno, Apellido Materno) en vez de un único campo "Nombre", siguiendo la convención mexicana.',
        ],
        items: [
          'Identificación fiscal y de seguridad social: RFC, CURP, NSS, fecha de alta en el IMSS, establecimiento y "patrón" (razón social patronal) para nómina.',
          'Datos bancarios: banco, número de cuenta y CLABE — se copian automáticamente al generar un nuevo contrato para el mismo empleado.',
          'Licencia de conducir y bandera "Es conductor": si un empleado se marca como conductor, aparece un botón para abrir su ficha directamente en Vigiliner (el sistema de rastreo de flotillas).',
          'Contacto de emergencia (hasta dos contactos, con parentesco) y datos del cónyuge si aplica.',
          'El mismo checklist de documentos que en Reclutamiento (INE, CURP, comprobante de domicilio, IMSS, SAT, Infonavit, Fonacot, historia clínica, etc.) se gestiona desde el botón "Documentos" de la ficha del empleado.',
        ],
      },
      {
        title: 'Vacaciones y tiempo personal',
        paragraphs: [
          'Cada empleado acumula un periodo de vacaciones por año de antigüedad, con días de derecho calculados automáticamente según la tabla vigente de la Ley Federal del Trabajo (reforma 2022): 12 días al cumplir 1 año, 14 al 2º, 16 al 3º, 18 al 4º, 20 al 5º, y 2 días adicionales por cada 5 años más de antigüedad después del 5º.',
          'Al solicitar vacaciones que abarcan más días de los disponibles en el periodo más reciente, el sistema reparte automáticamente los días entre los periodos disponibles, empezando por el más antiguo.',
          '"Tiempo por Tiempo" (TXT) es la bolsa de tiempo compensatorio: se puede solicitar como un trámite propio o generarse automáticamente al aprobar una ausencia marcada como TXT.',
        ],
      },
      {
        title: 'Actas administrativas',
        paragraphs: [
          'Las Actas Administrativas documentan formalmente una falta del trabajador, citando el Artículo 47 de la Ley Federal del Trabajo y la fracción específica que aplica (de la I a la XV, incluida la XIV Bis). Al elegir la fracción, el sistema completa automáticamente el texto legal correspondiente.',
        ],
        items: [
          'Tipos con formato de impresión ya definido: Velocidad, Faltas, Estado de ebriedad y Bajo desempeño.',
          'Tipos capturables pero sin un formato de impresión específico todavía: Consumo de sustancias y Falta de probidad.',
        ],
      },
      {
        title: 'Préstamos y anticipos',
        paragraphs: [
          'Registra préstamos o anticipos de nómina: monto solicitado, plazo, tipo de descuento (semanal o quincenal) y fecha de inicio de cobro. El sistema calcula el saldo pendiente y genera un documento imprimible con el monto solicitado escrito en letra (formato de pagaré), tomando la cuenta bancaria del contrato vigente del empleado.',
        ],
      },
      {
        title: 'Ciclo de vida: alta, cambios y baja',
        items: [
          'Alta: se crea la ficha del empleado; opcionalmente se le crea un usuario de acceso al sistema (con invitación por correo si tiene email corporativo, o con una contraseña temporal de cambio obligatorio si solo tiene número de empleado).',
          'Cambio de puesto: un asistente registra el puesto anterior, el nuevo puesto y la fecha de cambio, dejando un historial consultable con evidencia adjunta (p. ej. la carta de promoción).',
          'Baja: un asistente pide fecha de baja, tipo (renuncia voluntaria, término de contrato, abandono, despido por faltas/bajo desempeño/falta de probidad) y si la recontratación es viable o no. El empleado se archiva y queda fuera de los listados activos.',
          'Reactivación: un asistente similar reincorpora a un empleado dado de baja, con fecha y motivo.',
        ],
      },
      {
        title: 'Documentos generados',
        items: [
          'Carta Patronal: constancia de empleo (usada típicamente para trámites bancarios o de vivienda).',
          'Convenio de Salida: convenio de terminación laboral.',
          'Oficio de Remisión.',
          'Contrato y Addendum: el contrato de trabajo y sus modificaciones, generados en Word (.docx) a partir de los datos del expediente.',
        ],
      },
    ],
    technicalDoc: [
      {
        title: 'Modelo de datos',
        items: [
          'hr.direction / hr.department / hr.area (custom): jerarquía organizacional propia — Dirección con Director, Departamento ligado a una Dirección, Área con Coordinador y opcionalmente un Puesto asociado.',
          'hr.employee (extendido): decenas de campos mexicanos (RFC, CURP, NSS, banco/CLABE, licencia de conducir, contacto de emergencia) más los campos calculados de vacaciones (años de servicio, días con derecho, tomados y disponibles) y las relaciones a memorandos, préstamos, periodos de vacaciones, historial de puesto y TXT.',
          'hr.contract (extendido): duración con cálculo automático de fecha fin, numeración automática por empleado ("Contrato 1", "Contrato 2"...), datos bancarios heredados del contrato anterior, y estado inicial "Cerrado" si la fecha fin ya venció al crearlo.',
          'hr.memorandum (Actas Administrativas): referencia a un catálogo cerrado de fracciones del Artículo 47 de la LFT, con su texto legal completo autocompletado.',
          'hr.loan (Préstamos y Anticipos), hr.vacation.period / hr.vacation.allocation (periodos de vacaciones y su distribución), hr.time.off.in.lieu (Tiempo por Tiempo), hr.employee.document (checklist de documentos) y hr.employee.job.history (historial de puestos, con cierre automático del registro anterior al crear uno nuevo).',
          'hr.employee.archive.wizard / hr.employee.reactivate.wizard / hr.employee.job.change.wizard: asistentes transitorios (no dejan tabla propia de consulta) que registran baja, reactivación y cambio de puesto respectivamente, y alimentan hr.employee.history.',
        ],
      },
      {
        title: 'Cálculo de vacaciones (LFT)',
        paragraphs: [
          'Los días con derecho se calculan por años completos de antigüedad: 0 días con menos de 1 año, 12/14/16/18/20 del 1º al 5º año, y +2 días por cada 5 años adicionales después del 5º (tabla vigente tras la reforma a la LFT de 2022). Los días tomados y disponibles se recalculan automáticamente cada vez que cambia el estado de una ausencia.',
          'No se puede modificar la Fecha de Ingreso de un empleado si ya tiene días de vacaciones tomados en algún periodo — el sistema lo bloquea para no invalidar periodos ya disfrutados.',
        ],
      },
      {
        title: 'Automatizaciones',
        paragraphs: [
          'Un cron revisa periódicamente los contratos vencidos (fecha fin pasada y estado "Cerrado") y notifica automáticamente, por el chatter, a los empleados del área de "Gestión de Talento".',
        ],
      },
      {
        title: 'Seguridad',
        paragraphs: [
          'Este módulo no define grupos de seguridad propios: usa los grupos estándar de Odoo hr.group_hr_user (Encargado de RRHH — ve y gestiona a todos los empleados) y hr.group_hr_manager (Administrador — además configura). La mayoría de los modelos nuevos (préstamos, actas, periodos de vacaciones, contratos, direcciones, áreas) tienen permisos abiertos a cualquier usuario interno (base.group_user) a nivel de permisos de acceso; en la práctica, qué ve cada quien depende también de los menús visibles para su perfil.',
        ],
      },
      {
        title: 'Integraciones externas',
        paragraphs: [
          'Vigiliner: un empleado marcado como "Es conductor" se sincroniza automáticamente (alta/baja) con Vigiliner, la plataforma de rastreo de flotillas — Vigiliner lo trata como conductor interno.',
          'Sistema legado (CodeIgniter): altas, bajas, reactivaciones y actas administrativas se sincronizan hacia un sistema externo construido en CodeIgniter mediante una API REST propia (URL y token configurables en Ajustes).',
          'Guardar cualquier cambio en la ficha de un empleado exige que la sincronización con el sistema legado (CodeIgniter) responda correctamente — si esa API no está configurada o no responde, Odoo rechaza el guardado. En un ambiente local sin esa integración configurada, esto impide editar empleados existentes (se ve como un error de servidor al presionar Guardar).',
        ],
      },
      {
        title: 'Estado actual',
        statusItems: [
          { label: 'Expediente del empleado (datos MX, org, documentos)', tone: 'done' },
          { label: 'Vacaciones y periodos (cálculo LFT + distribución automática)', tone: 'done' },
          { label: 'Actas administrativas', text: 'Faltan formatos de impresión para "Consumo" y "Falta de probidad".', tone: 'partial' },
          {
            label: 'Préstamos y anticipos',
            text: 'El modelo y el cálculo funcionan, pero la pestaña está oculta en la ficha del empleado y no tiene menú propio — no es accesible en la interfaz actual.',
            tone: 'partial',
          },
          {
            label: 'Alta, cambio de puesto, baja y reactivación',
            text: 'Cambio de puesto no tiene permisos de acceso configurados (ningún usuario puede abrirlo); alta y baja dependen de guardar la ficha del empleado, bloqueada por el requisito de sincronización con CodeIgniter.',
            tone: 'partial',
          },
          { label: 'Documentos generados (Carta Patronal, Convenio de Salida, Remisión, Contrato, Addendum)', tone: 'done' },
          {
            label: 'Dashboard de Empleados',
            text: 'No cargó contenido en este ambiente de prueba al momento de revisarlo — pendiente de confirmar si es un problema de datos o de assets locales.',
            tone: 'partial',
          },
          {
            label: 'Edición de empleados en ambientes sin el sistema legado configurado',
            text: 'Bloqueada por el requisito de sincronización con CodeIgniter (ver Integraciones externas).',
            tone: 'partial',
          },
          { label: 'Resto de módulos del ERP (Asistencia, Nómina...)', tone: 'pending' },
        ],
      },
    ],
    manualOverview: {
      roleColumns: ['Encargado de RRHH', 'Empleado (autoservicio)', 'Jefe directo / Aprobador'],
      rows: [
        { capability: 'Ver/editar el expediente de cualquier empleado', values: ['Sí', 'Solo el propio', '—'] },
        { capability: 'Dar de alta, cambiar de puesto o dar de baja', values: ['Sí', '—', '—'] },
        { capability: 'Registrar actas administrativas', values: ['Sí', '—', '—'] },
        { capability: 'Gestionar contratos (alta, addendum, cancelación)', values: ['Sí', '—', '—'] },
        { capability: 'Registrar préstamos y anticipos', values: ['Sí (función oculta en este ambiente)', '—', '—'] },
        { capability: 'Gestionar Direcciones, Áreas y Puestos', values: ['Sí', '—', '—'] },
        { capability: 'Solicitar mis vacaciones o permisos', values: ['Sí (para sí mismo)', 'Sí', '—'] },
        { capability: 'Aprobar vacaciones/permisos del equipo', values: ['—', '—', 'Sí'] },
      ],
    },
    userManual: [
      {
        id: 'encargado-rrhh',
        name: 'Encargado de RRHH',
        summary:
          'Administra el expediente completo de cada trabajador: datos personales y fiscales, organización, contratos, actas administrativas, préstamos, vacaciones y el ciclo de alta/cambios/baja. Es el rol de uso diario en el módulo de Empleados.',
        steps: [
          {
            title: 'Listado de empleados',
            description: [
              'Empleados → Empleados muestra a todo el personal activo en vista kanban (foto, puesto, contacto), filtrable por empresa y departamento desde el panel lateral.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-rrhh/01-listado-empleados.jpg',
                width: 1519,
                height: 784,
                alt: 'Listado kanban de empleados filtrable por departamento',
              },
            ],
          },
          {
            title: 'Ficha del empleado',
            description: [
              'El encabezado agrupa el nombre en tres campos (Nombres, Apellido Paterno, Apellido Materno), la organización (Dirección, Área, Puesto, Jefe Inmediato) y accesos directos: fecha de contratación, Organigrama, WhatsApp, Documentos, Tiempo personal y Horas adicionales. Los botones de la barra superior generan Carta Patronal, Convenio de Salida y Oficio de Remisión, o inician el proceso de baja.',
              'La información se organiza en pestañas: Currículum, Información Laboral, Insignias recibidas, Información Personal, Cursos, Actas Administrativas, Vacaciones, Permisos y Ajustes.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-rrhh/02-ficha-empleado.jpg',
                width: 1519,
                height: 784,
                alt: 'Ficha de un empleado con sus botones de acceso rápido y pestañas',
              },
            ],
          },
          {
            title: 'Información Laboral',
            description: [
              'Ubicación laboral, fecha de ingreso, patrón y establecimiento (para nómina/IMSS), y los datos bancarios (banco, cuenta, CLABE) que se copiarán automáticamente al crear un nuevo contrato para este empleado.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-rrhh/03-informacion-laboral.jpg',
                width: 1519,
                height: 784,
                alt: 'Pestaña Información Laboral con ubicación, fecha de ingreso y datos bancarios',
              },
            ],
          },
          {
            title: 'Actas Administrativas',
            description: [
              'Desde la pestaña o el botón "Nueva Acta" se documenta una falta citando la fracción correspondiente del Artículo 47 de la LFT — el texto legal se completa solo al elegirla. Según el tipo (Velocidad, Faltas, Estado de ebriedad, Bajo desempeño) se puede descargar un formato de impresión ya definido.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-rrhh/04-actas-administrativas.jpg',
                width: 1519,
                height: 784,
                alt: 'Pestaña Actas Administrativas con el listado de actas del empleado',
              },
            ],
          },
          {
            title: 'Préstamos y anticipos',
            description: [
              'Desde el botón "Nuevo Préstamo o Anticipo" se registra el monto, plazo, tipo de desembolso y tipo de descuento; el sistema calcula el saldo pendiente y genera un documento con el monto escrito en letra, tomando la cuenta bancaria del contrato vigente.',
            ],
            businessRules: [
              'En este ambiente, la pestaña "Préstamos" de la ficha del empleado está deshabilitada (oculta) y no hay ningún menú que la reemplace, así que Recursos Humanos no puede llegar a esta pantalla navegando por la interfaz normal — hay que pedir a Desarrollo que la habilite antes de usarla en producción.',
            ],
            pendingScreenshots: true,
          },
          {
            title: 'Vacaciones y periodos',
            description: [
              'Resume años de servicio, días con derecho, tomados y disponibles, con el botón "Solicitar Vacaciones" y el detalle de cada periodo anual (inicio, fin, días derecho/tomados/restantes). Si una solicitud abarca más días de los que quedan en el periodo más reciente, el sistema los reparte automáticamente entre los periodos disponibles, del más antiguo al más nuevo.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-rrhh/05-vacaciones.jpg',
                width: 1519,
                height: 784,
                alt: 'Pestaña Vacaciones con el resumen y los periodos del empleado',
              },
            ],
          },
          {
            title: 'Organización: Direcciones, Áreas y Puestos',
            description: [
              'Direcciones agrupa a la empresa por Dirección (con su Director) y muestra sus departamentos. Áreas agrupa por Área (con su Coordinador) dentro de cada departamento. Puestos de trabajo lista cada puesto con su departamento, área, número de plazas objetivo, postulaciones recibidas y si está publicado.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-rrhh/06-direcciones.jpg',
                width: 1519,
                height: 784,
                alt: 'Formulario de una Dirección con sus departamentos',
              },
              {
                src: 'products/odoo/manual/encargado-rrhh/07-areas.jpg',
                width: 1519,
                height: 784,
                alt: 'Listado kanban de Áreas con su cantidad de empleados',
              },
              {
                src: 'products/odoo/manual/encargado-rrhh/08-puestos-trabajo.jpg',
                width: 1519,
                height: 784,
                alt: 'Listado de Puestos de trabajo con departamento, área y estado de publicación',
              },
            ],
          },
          {
            title: 'Alta, cambio de puesto y baja',
            description: [
              'Alta: se completa la ficha del empleado y, opcionalmente, se le crea un usuario con el botón correspondiente (invitación por correo si tiene email corporativo, o contraseña temporal de cambio obligatorio si solo se le asignó número de empleado).',
              'Cambio de puesto: un asistente ("Cambiar Puesto", disponible desde el menú de acciones ⚙ de la ficha del empleado) pide el nuevo puesto y la fecha de cambio, y deja registrado el puesto anterior en el historial, con posibilidad de adjuntar evidencia (p. ej. la carta de promoción).',
              'Baja: el botón "Dar de baja" abre un asistente que pide fecha, tipo de baja (renuncia, término de contrato, abandono, despido) y si la recontratación es viable; el empleado se archiva. "Reactivar" hace el proceso inverso.',
            ],
            businessRules: [
              'Guardar cualquier cambio en un empleado (alta, edición o baja) requiere que la sincronización con el sistema legado (CodeIgniter) responda correctamente — esto aplica tanto a la creación como a la actualización de la ficha. Si esa integración no está configurada o no responde, como ocurre en este ambiente de pruebas, el guardado se rechaza con un error de servidor en vez de completarse; por eso este paso no tiene capturas propias por ahora.',
              'El asistente de "Cambiar Puesto" además requiere que su modelo tenga un permiso de acceso (ir.model.access) configurado para el usuario; en un ambiente donde falte esa regla, el sistema responde "Ningún grupo permite esta operación" al intentar abrirlo.',
            ],
            pendingScreenshots: true,
          },
          {
            title: 'Contratos',
            description: [
              'Empleados → Contratos muestra todos los contratos agrupados por estado: Nuevo, En proceso, Vencido y Cancelado. Cada contrato hereda del empleado su ubicación, dirección, área, departamento y puesto de trabajo, y al crearse se numera automáticamente ("Contrato 1", "Contrato 2"...) según cuántos tenga ya ese empleado.',
              'Al elegir una Duración del Contrato (30/60/90/180 días, 1 año, 2 años o Indefinido) el sistema calcula automáticamente la Fecha Fin; si se edita esa fecha a mano, la duración cambia sola a "Personalizado". Si la fecha fin ya venció al crear el contrato, este nace directamente en estado "Vencido" en vez de "Nuevo".',
              'Los botones "Generar Contrato" y "Addendum" producen los documentos en Word (.docx) a partir de los datos del expediente; "Cancelar Contrato" lo pasa a estado Cancelado.',
            ],
            businessRules: [
              'Los datos bancarios (banco, cuenta, CLABE) se copian automáticamente del contrato anterior más reciente del mismo empleado al crear uno nuevo, para no tener que volver a capturarlos.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-rrhh/10-contratos-lista.jpg',
                width: 1568,
                height: 764,
                alt: 'Listado de Contratos agrupado por estado: Nuevo, En proceso, Vencido y Cancelado',
              },
              {
                src: 'products/odoo/manual/encargado-rrhh/11-contrato-detalle.jpg',
                width: 1568,
                height: 764,
                alt: 'Formulario de un contrato individual con fechas, duración y botones Generar Contrato y Addendum',
              },
            ],
          },
        ],
      },
      {
        id: 'empleado-autoservicio',
        name: 'Empleado (autoservicio)',
        summary:
          'Cualquier trabajador con usuario en el sistema puede consultar su propio expediente y gestionar su tiempo personal, sin necesitar permisos de RRHH.',
        steps: [
          {
            title: 'Mi tiempo',
            description: [
              'Desde la app "Tiempo personal" → Mi tiempo se ve el calendario anual con los días ya tomados, por aprobar y rechazados (según la leyenda de colores), y cuántas solicitudes están pendientes de respuesta.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/empleado/01-mi-tiempo.jpg',
                width: 1519,
                height: 784,
                alt: 'Calendario anual de Mi tiempo con solicitudes pendientes, validadas y rechazadas',
              },
            ],
          },
          {
            title: 'Mi ficha',
            description: [
              'Desde el menú del avatar (esquina superior derecha) → "Mi perfil", cada trabajador ve y en parte edita su propia ficha: datos de contacto, currículum, habilidades e idiomas, e información personal — sujeto a los mismos campos que gestiona RRHH.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/empleado-autoservicio/01-mi-ficha.jpg',
                width: 1568,
                height: 764,
                alt: 'Vista "Mi perfil" de un empleado con sus datos de contacto y pestañas de autoservicio',
              },
            ],
          },
        ],
      },
      {
        id: 'jefe-directo',
        name: 'Jefe directo / Aprobador',
        summary:
          'Aprueba o rechaza las solicitudes de vacaciones y permisos de las personas a su cargo, desde el menú "Gestión" de la app Tiempo personal.',
        steps: [
          {
            title: 'Aprobar solicitudes del equipo',
            description: [
              'Tiempo personal → Gestión muestra las solicitudes de su equipo pendientes de validar. Al aprobar una ausencia de tipo vacaciones, el sistema distribuye automáticamente los días entre los periodos de vacaciones disponibles del empleado.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/01-aprobacion-dos-niveles.jpg',
                width: 1519,
                height: 784,
                alt: 'Pantalla de aprobación de solicitudes de tiempo personal en dos niveles',
              },
            ],
          },
        ],
      },
    ],
    manualGuides: [
      {
        id: 'registrar-acta',
        title: 'Registrar una Acta Administrativa',
        role: 'Encargado de RRHH',
        summary: 'Documentar formalmente una falta de un empleado, con respaldo en el Artículo 47 de la LFT.',
        steps: [
          {
            title: 'Abrir el formulario',
            description:
              'En la ficha del empleado, pestaña "Actas Administrativas", presiona "Nueva Acta" (o el botón equivalente en el encabezado de la ficha).',
          },
          {
            title: 'Elegir la fracción y describir los hechos',
            description:
              'Selecciona el Tipo de Acta (Velocidad, Faltas, Estado de ebriedad, Consumo, Falta de probidad o Bajo desempeño) y la Fracción del Artículo 47 que aplica — el texto legal completo se llena solo. Redacta la descripción/hechos y guarda.',
          },
          {
            title: 'Descargar el formato',
            description:
              'Si el tipo tiene formato de impresión definido (Velocidad, Faltas, Estado de ebriedad, Bajo desempeño), usa "Descargar" para obtener el PDF listo para firma.',
          },
        ],
      },
      {
        id: 'solicitar-vacaciones',
        featuredLabel: 'Solicitar vacaciones',
        title: 'Solicitar vacaciones',
        role: 'Empleado (autoservicio)',
        summary: 'Pedir días de descanso con cargo a los periodos de vacaciones acumulados.',
        steps: [
          {
            title: 'Abrir la solicitud',
            description:
              'Desde "Tiempo personal" o desde la pestaña Vacaciones de tu propia ficha, presiona "Solicitar Vacaciones" (o "Nuevo" en Mi tiempo personal).',
          },
          {
            title: 'Elegir fechas y enviar',
            description:
              'Indica el tipo de ausencia (Vacaciones), el rango de fechas y envía la solicitud. Queda "Por Aprobar" hasta que tu jefe directo la valide.',
          },
          {
            title: 'Después de aprobada',
            description:
              'Al aprobarse, el sistema descuenta los días automáticamente del periodo de vacaciones más antiguo que tenga saldo disponible, repartiéndolos entre varios periodos si hace falta.',
          },
        ],
      },
      {
        id: 'dar-de-baja',
        title: 'Dar de baja a un empleado',
        role: 'Encargado de RRHH',
        summary: 'Archivar a un trabajador que deja la empresa, dejando registro del motivo.',
        steps: [
          {
            title: 'Abrir el asistente',
            description:
              'En la ficha del empleado, presiona el botón rojo "Dar de baja" en el encabezado.',
          },
          {
            title: 'Completar los datos de la baja',
            description:
              'Indica la fecha de baja, el Tipo de Baja (renuncia voluntaria, término de contrato, abandono, despido por faltas/bajo desempeño/falta de probidad), si la recontratación es viable o no, y el motivo. Confirma para archivar al empleado.',
          },
        ],
      },
    ],
  },
  {
    slug: 'odoo-asistencia',
    familySlug: 'odoo-erp',
    moduleName: 'Asistencia',
    moduleSummary:
      'Check-in y check-out con geolocalización y foto, aprobación de registros, puntualidad y reportes para nómina.',
    moduleIcon: 'clock',
    moduleStage: 'Jornada diaria',
    name: 'Odoo ERP · Asistencia',
    shortDescription: 'Documentación funcional y técnica del módulo de Asistencia en el ERP Odoo de Estevez.Jor.',
    status: 'disponible',
    statusLabel: 'Manual disponible',
    logoUrl: 'products/odoo-erp.png',
    logoWidth: 648,
    logoHeight: 228,
    functionalDoc: [
      {
        title: '¿Qué es este módulo?',
        paragraphs: [
          'Es el módulo de Asistencias de Odoo, ampliado por Estevez.Jor con controles de geolocalización, geocercas, reconocimiento facial y foto, dirección IP y motivo — capturados en cada entrada y salida — más un flujo propio de aprobación (Pendiente / Aprobado / Rechazado), un cierre automático de asistencias olvidadas, un dashboard de puntualidad y reportes en Excel para nómina.',
        ],
      },
      {
        title: 'Roles de usuario',
        items: [
          'Empleado: registra su propia entrada y salida (desde su usuario o desde un quiosco/tablet compartido) y consulta su historial de asistencias y horas trabajadas.',
          'Encargado de Asistencia: revisa las asistencias marcadas como pendientes, las aprueba o rechaza con una observación, configura geocercas y consulta el dashboard y los reportes de asistencia/nómina.',
        ],
      },
      {
        title: 'Qué se captura en cada check-in/check-out',
        items: [
          'Geolocalización: latitud y longitud, con enlace directo a Google Maps.',
          'Geocerca: si la empresa tiene zonas definidas, se registra si el registro cayó dentro o fuera de alguna de ellas.',
          'Foto o reconocimiento facial (mutuamente excluyentes): una fotografía de la persona al momento de marcar, o su verificación automática por reconocimiento facial.',
          'Dirección IP y dispositivo: incluye si el check-in se hizo desde un celular y con qué plataforma (Android, iOS, Windows, etc.).',
          'Motivo: un texto libre opcional sobre por qué se marca la entrada o salida.',
          'Estas capturas son controles independientes que la empresa activa o desactiva por separado en Configuración — no todas tienen que estar activas al mismo tiempo.',
        ],
      },
      {
        title: 'Aprobación automática y manual',
        paragraphs: [
          'Cada vez que se registra o corrige una entrada, el sistema evalúa automáticamente dos condiciones: si hubo retardo (entrada después de las 8:10 a.m.) y si el check-in cayó dentro de alguna geocerca asignada al empleado.',
        ],
        items: [
          'Si no hubo retardo y el check-in cayó dentro de alguna geocerca asignada al empleado, la asistencia se aprueba sola con la etiqueta "Aprobado automáticamente".',
          'Si hubo retardo, o el empleado no tiene ninguna geocerca configurada, o marcó fuera de las suyas, la asistencia queda "Pendiente" con la etiqueta correspondiente (Retardo / Sin Geocerca / Fuera de geocerca) para que el Encargado de Asistencia la revise y decida aprobarla o rechazarla.',
        ],
      },
      {
        title: 'Cierre automático de asistencias olvidadas',
        paragraphs: [
          'Todos los días a las 23:58 (hora de México), un proceso automático busca asistencias con entrada registrada pero sin salida, y las cierra usando la misma hora de entrada como salida, marcándolas como "Cerrado Automáticamente". En el listado, esa salida se muestra como "No Registró" en vez de una hora, para diferenciarla de una salida real.',
        ],
      },
      {
        title: 'Dashboard de puntualidad',
        paragraphs: [
          'Muestra, para cada empleado, una cuadrícula día por día del mes en curso: una marca de presente (✅) o ausente (❌), o el código y color del tipo de ausencia si ese día tuvo un permiso/vacación aprobado.',
        ],
      },
      {
        title: 'Reportes para nómina',
        items: [
          'Reporte de Asistencias: un registro por cada entrada/salida en el rango de fechas elegido, con número de empleado, nombre, fecha y hora de entrada/salida, tipo, empresa y tipo de pago — pensado para auditar el detalle de marcaciones.',
          'Reporte de Nómina: una fila por empleado con sus datos generales (número, nombre, fecha de ingreso, empresa, departamento, puesto, tipo de pago), los totales del periodo (asistencias, vacaciones, retardos, incapacidades, permisos, faltas) y una columna por cada día del rango — pensado para alimentar directamente el proceso de nómina.',
          'Ambos se generan en Excel (.xlsx) y se pueden filtrar por rango de fechas, empresa y departamento (el de Asistencias también por tipo de pago).',
        ],
      },
    ],
    technicalDoc: [
      {
        title: 'Arquitectura',
        paragraphs: [
          'Dos módulos encadenados: `hr_attendance_controls_adv` (base de terceros, agrega geolocalización/geocerca/reconocimiento facial/foto/IP/motivo sobre `hr.attendance`) y `hr_attendance_estevez`, que lo extiende con el flujo de aprobación, el cierre automático, el dashboard y los reportes de nómina en Excel (usa pandas).',
        ],
      },
      {
        title: 'Modelo de datos',
        items: [
          'hr.attendance (extendido dos veces): coordenadas y geocercas de entrada/salida, foto de entrada/salida, IP y dispositivo, motivo (de la base de terceros); y `status` (Pendiente/Aprobado/Rechazado), `tag_ids`, `is_auto_closed`, mapas embebidos de entrada/salida (de Estevez).',
          'hr.attendance.geofence: zona geográfica (polígono dibujado en un mapa) con empleados asignados; un check-in se compara contra las geocercas del empleado, no contra todas las de la empresa.',
          'hr.attendance.tag: etiquetas de asistencia — el paquete trae 4 predefinidas: Retardo, Sin Geocerca, Fuera de geocerca (rojas) y Aprobado automáticamente (verde).',
          'hr.attendance.reasons: catálogo de motivos disponibles para check-in/check-out (del módulo base de terceros).',
          'hr.attendance.approve.wizard / hr.attendance.reject.wizard / hr.attendance.photo.wizard / hr.attendance.location.wizard / hr.attendance.log.wizard: asistentes transitorios para aprobar, rechazar, ver la foto, ver la ubicación en mapa completo, y ver/agregar comentarios de una asistencia.',
          'attendance.report.wizard / payroll.report.wizard: asistentes que arman los dos reportes Excel a partir de hr.employee, hr.attendance y hr.leave combinados con pandas.',
        ],
      },
      {
        title: 'Lógica de aprobación automática',
        paragraphs: [
          'Cada vez que se escribe check_in, check_in_latitude/longitude, check_in_geofence_ids o employee_id en una asistencia, se recalculan sus etiquetas y estado: retardo si la hora local de entrada es posterior a las 8:10 a.m.; sin geocerca si el empleado no tiene ninguna geocerca asignada; fuera de geocerca si tiene geocercas pero el check-in no cayó dentro de ninguna de ellas. Sin ninguna de esas condiciones, el registro pasa a "Aprobado" automáticamente.',
        ],
      },
      {
        title: 'Automatizaciones (cron jobs)',
        paragraphs: [
          'Un cron diario a las 23:58 hora de México (04:58 UTC) busca asistencias con check_in pero sin check_out y las cierra igualando check_out a check_in, marcando `is_auto_closed = True`.',
        ],
      },
      {
        title: 'Seguridad',
        paragraphs: [
          'El módulo agrega el grupo "Empleado: Responsable de asistencia" (categoría "Registrar Asistencia"), restringido por regla de registro a sus propias asistencias (`employee_id.user_id = usuario actual`) y a lectura básica de datos de empleados. La aprobación/rechazo y el resto de la gestión usan los grupos estándar de Asistencias de Odoo (Encargado/Administrador), sin restricción adicional a nivel de permisos en los asistentes de aprobar/rechazar.',
        ],
      },
      {
        title: 'Estado actual',
        statusItems: [
          { label: 'Captura geolocalización/geocerca/IP/motivo en check-in y check-out', tone: 'done' },
          { label: 'Flujo de aprobación (Pendiente/Aprobado/Rechazado) con etiquetas automáticas', tone: 'done' },
          { label: 'Cierre automático de asistencias olvidadas (cron 23:58)', tone: 'done' },
          { label: 'Dashboard de puntualidad', tone: 'done' },
          { label: 'Reportes de Asistencias y de Nómina en Excel', tone: 'done' },
          {
            label: 'Reconocimiento facial (kiosco)',
            text: 'El motor (face-api.js) carga correctamente; no se probó un registro real por cámara en este recorrido.',
            tone: 'partial',
          },
          { label: 'Geocercas', text: 'Sin geocercas configuradas en este ambiente de prueba — no se pudo ver el editor de polígonos con datos reales.', tone: 'partial' },
        ],
      },
    ],
    manualOverview: {
      roleColumns: ['Empleado', 'Encargado de Asistencia'],
      rows: [
        { capability: 'Registrar mi propia entrada/salida', values: ['Sí', 'Sí (la propia)'] },
        { capability: 'Ver/editar asistencias de otros empleados', values: ['—', 'Sí'] },
        { capability: 'Aprobar o rechazar una asistencia pendiente', values: ['—', 'Sí'] },
        { capability: 'Configurar geocercas', values: ['—', 'Sí'] },
        { capability: 'Ver el dashboard de puntualidad', values: ['—', 'Sí'] },
        { capability: 'Generar reportes de Asistencias / Nómina', values: ['—', 'Sí'] },
      ],
    },
    userManual: [
      {
        id: 'empleado-asistencia',
        name: 'Empleado',
        summary:
          'Registra su propia entrada y salida (con geolocalización, foto o reconocimiento facial según lo que la empresa tenga activado) y consulta su historial de asistencias.',
        steps: [
          {
            title: 'Mis asistencias',
            description: [
              'Desde Asistencias → Información general se ve el propio historial agrupado por mes, con horas trabajadas y horas extra por cada registro de entrada/salida.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/empleado-asistencia/01-mis-asistencias.jpg',
                width: 1519,
                height: 784,
                alt: 'Historial de asistencias propio agrupado por mes, con horas trabajadas y extra',
              },
            ],
          },
          {
            title: 'Detalle de una asistencia',
            description: [
              'Cada registro muestra su estado (Pendiente / Aprobado / Rechazado) y, por separado para Entrada y Salida, la IP, el dispositivo, la geocerca detectada y un mapa con las coordenadas GPS capturadas.',
            ],
            businessRules: [
              'Si no hay señal GPS al marcar, el mapa se muestra vacío ("Sin ubicación GPS") en vez de fallar — el registro de asistencia se guarda igual.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/empleado-asistencia/02-detalle-asistencia.jpg',
                width: 1519,
                height: 784,
                alt: 'Detalle de una asistencia con las secciones de Entrada y Salida, IP, dispositivo y mapa GPS',
              },
            ],
          },
          {
            title: 'Modo quiosco (check-in compartido)',
            description: [
              'Asistencias → Modo quiosco abre una pantalla independiente pensada para una tablet o computadora compartida en la entrada del sitio de trabajo: reloj y fecha en grande, y una tarjeta para escanear una credencial RFID.',
              'Sin lector RFID, "Identify Manually" abre el directorio de empleados en tarjetas con foto, filtrable por departamento en el panel lateral; al tocar la propia tarjeta se registra la entrada o salida de esa persona en ese momento.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/empleado-asistencia/03-quiosco-escanear.jpg',
                width: 1568,
                height: 764,
                alt: 'Pantalla del quiosco compartido con reloj, fecha y tarjeta para escanear la credencial',
              },
              {
                src: 'products/odoo/manual/empleado-asistencia/04-quiosco-identificar.jpg',
                width: 1568,
                height: 764,
                alt: 'Directorio de empleados en tarjetas, filtrable por departamento, para identificarse manualmente en el quiosco',
              },
            ],
          },
        ],
      },
      {
        id: 'encargado-asistencia',
        name: 'Encargado de Asistencia',
        summary:
          'Revisa las asistencias pendientes de todo el personal, las aprueba o rechaza, configura geocercas y da seguimiento a la puntualidad general por el dashboard y los reportes.',
        steps: [
          {
            title: 'Revisar y aprobar asistencias pendientes',
            description: [
              'El listado de gestión muestra empleado, departamento, puesto, etiquetas (Retardo, Sin Geocerca, Fuera de geocerca, etc.) y el estado de cada asistencia, con botones directos para aprobar (✓ verde), rechazar (✗ rojo) o ver/agregar comentarios (💬).',
            ],
            businessRules: [
              'Rechazar una asistencia exige escribir una observación; aprobarla no la exige, pero se puede agregar una si se quiere dejar constancia.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-asistencia/01-gestion-pendientes.jpg',
                width: 1519,
                height: 784,
                alt: 'Listado de gestión de asistencias con estado Pendiente y botones de aprobar/rechazar/comentar',
              },
              {
                src: 'products/odoo/manual/encargado-asistencia/02-aprobar-asistencia.jpg',
                width: 1519,
                height: 784,
                alt: 'Ventana Aprobar Asistencia con campo de observación opcional',
              },
            ],
          },
          {
            title: 'Dashboard de puntualidad',
            description: [
              'Una cuadrícula con un empleado por fila y un día por columna: ✅ si asistió, ❌ si faltó, o el color/código del tipo de ausencia si ese día tuvo un permiso o vacación aprobado, con el total del periodo por empleado.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-asistencia/03-dashboard.jpg',
                width: 1519,
                height: 784,
                alt: 'Dashboard de puntualidad con la cuadrícula diaria de asistencia por empleado',
              },
            ],
          },
          {
            title: 'Configurar geocercas',
            description: [
              'Configuración → Geocercas permite dibujar zonas permitidas de check-in directamente sobre un mapa y asignarles los empleados que deben marcar dentro de ellas.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-asistencia/04-geocercas-mapa.jpg',
                width: 1519,
                height: 784,
                alt: 'Editor de geocercas sobre un mapa',
              },
            ],
          },
          {
            title: 'Generar reportes',
            description: [
              'Reportes → Reporte de Asistencias o Reporte de Nómina abren un asistente donde se elige el rango de fechas y, opcionalmente, empresa/departamento (y tipo de pago en el de Asistencias) antes de descargar el Excel.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-asistencia/05-reporte-asistencias.jpg',
                width: 1519,
                height: 784,
                alt: 'Asistente para generar el Reporte de Asistencias con filtros de fecha, empresa y departamento',
              },
            ],
          },
        ],
      },
    ],
    manualGuides: [
      {
        id: 'aprobar-asistencia',
        title: 'Aprobar o rechazar una asistencia pendiente',
        role: 'Encargado de Asistencia',
        summary: 'Resolver una asistencia marcada como Pendiente por retardo o problema de geocerca.',
        steps: [
          {
            title: 'Ubicar la asistencia',
            description:
              'En el listado de gestión, filtra o busca por empleado; las asistencias pendientes muestran el badge naranja "Pendiente" y su etiqueta (Retardo, Sin Geocerca o Fuera de geocerca).',
          },
          {
            title: 'Aprobar o rechazar',
            description:
              'Presiona el botón verde (✓) para aprobar — puedes agregar una observación opcional — o el botón rojo (✗) para rechazar, donde la observación es obligatoria. El estado se actualiza de inmediato en el listado.',
          },
        ],
      },
      {
        id: 'generar-reporte-nomina',
        featuredLabel: 'Reporte de nómina',
        title: 'Generar el reporte de nómina',
        role: 'Encargado de Asistencia',
        summary: 'Exportar a Excel el resumen de asistencias, ausencias y faltas de un periodo, listo para nómina.',
        steps: [
          {
            title: 'Abrir el asistente',
            description: 'Reportes → Reporte de Nómina.',
          },
          {
            title: 'Elegir el periodo y filtros',
            description:
              'Define la fecha de inicio y fin del periodo a reportar, y opcionalmente filtra por empresa o departamento.',
          },
          {
            title: 'Descargar',
            description:
              'Al generar, se descarga un Excel con una fila por empleado: sus datos generales, los totales del periodo (asistencias, vacaciones, retardos, incapacidades, permisos, faltas) y una columna por cada día del rango.',
          },
        ],
      },
    ],
  },
  {
    slug: 'odoo-tiempo-personal',
    familySlug: 'odoo-erp',
    moduleName: 'Tiempo personal',
    moduleSummary:
      'Vacaciones, permisos e incapacidades con saldos por antigüedad y flujo de aprobación del jefe directo.',
    moduleIcon: 'calendar',
    moduleStage: 'Ausencias',
    name: 'Odoo ERP · Tiempo personal',
    shortDescription: 'Documentación funcional y técnica del módulo de Tiempo personal (vacaciones, permisos e incapacidades) en el ERP Odoo de Estevez.Jor.',
    status: 'disponible',
    statusLabel: 'Manual disponible',
    logoUrl: 'products/odoo-erp.png',
    logoWidth: 648,
    logoHeight: 228,
    functionalDoc: [
      {
        title: '¿Qué es este módulo?',
        paragraphs: [
          'Es el módulo estándar de Tiempo Personal (Time Off) de Odoo, donde cualquier empleado solicita vacaciones, permisos u otro tipo de ausencia, y su jefe directo o Recursos Humanos las aprueba. Estevez.Jor no lo modifica a fondo: lo conecta con la lógica de vacaciones por antigüedad y "Tiempo por Tiempo" que vive en el módulo de Empleados, y con el dashboard de puntualidad del módulo de Asistencia.',
          'Las Incapacidades (bajas médicas) se gestionan en su propio módulo dedicado ("Incapacidades Estevez"), pero cada incapacidad aprobada genera automáticamente una ausencia aquí, así que también aparece en el calendario y en los saldos de este módulo.',
        ],
      },
      {
        title: 'Roles de usuario',
        items: [
          'Empleado: solicita su propio tiempo personal (vacaciones, permisos, etc.), ve su calendario y el de su equipo, y consulta cuántos días tiene disponibles por cada tipo.',
          'Jefe directo / Encargado de Tiempo Personal: aprueba o rechaza las solicitudes de su equipo (primera aprobación) y, si el tipo de ausencia lo requiere, hay una segunda validación posterior. También aprueba las asignaciones de días y configura los tipos de tiempo personal, planes de acumulación y días festivos.',
        ],
      },
      {
        title: 'Tipos de tiempo personal configurados',
        paragraphs: [
          'La empresa tiene 7 tipos de tiempo personal definidos, cada uno con sus propias reglas de aprobación y si necesita o no una asignación previa de días:',
        ],
        items: [
          'Tiempo personal pagado — el tipo usado para vacaciones.',
          'Tiempo personal por enfermedad',
          'Sin pagar',
          'Días compensatorios — el tipo usado para "Tiempo por Tiempo" (TXT).',
          'Horas extra',
          'Permisos por paternidad/maternidad',
          'Tiempo personal en capacitación',
        ],
      },
      {
        title: 'Solicitar tiempo personal',
        paragraphs: [
          'Al crear una solicitud se elige el tipo, el rango de fechas y, si el tipo lo requiere, se ve una "Distribución por Períodos": si la solicitud abarca más de un periodo de vacaciones del empleado, el sistema muestra cuántos días tomará de cada uno antes de guardar.',
        ],
      },
      {
        title: 'Aprobación de solicitudes',
        paragraphs: [
          'Cada tipo de tiempo personal define su propio nivel de aprobación: sin validación, solo por el encargado de tiempo personal, o en dos pasos (primero el jefe directo del empleado, después el encargado de tiempo personal). Una solicitud en el segundo paso se muestra como "Segunda aprobación" y se resuelve con el botón "Validar" en vez de "Aprobar".',
        ],
      },
      {
        title: 'Asignaciones de días',
        paragraphs: [
          'Antes de poder tomar tiempo personal de un tipo que "Necesita asignación", tiene que existir una asignación aprobada que le dé esos días al empleado (por ejemplo, los días de vacaciones que le corresponden por su antigüedad). Las asignaciones también pasan por su propio flujo de aprobación, separado del de las solicitudes de ausencia.',
        ],
      },
      {
        title: 'Calendario de equipo',
        paragraphs: [
          'Información general muestra un calendario mensual con quién de tu equipo está o estará ausente, coloreado según el estado (Validado, Por aprobar, Rechazado) — útil para planear antes de aprobar una solicitud nueva.',
        ],
      },
      {
        title: 'Reportes',
        items: [
          'Por empleado: la ausencias del equipo agrupadas por empleado y tipo, con filtros por estado (Por aprobar, Aprobado, Segunda aprobación) y departamento.',
          'Por tipo: la misma información pero agrupada primero por tipo de tiempo personal.',
          'Balance: una tabla dinámica (pivote) con un empleado por fila y un tipo de tiempo personal por columna, mostrando días y horas planeados/tomados de cada uno — la vista más completa para ver de un vistazo cómo está repartido el tiempo personal de todo el equipo.',
        ],
      },
      {
        title: 'Días festivos, días obligatorios y planes de acumulación',
        paragraphs: [
          'Configuración → Días festivos define periodos (como "Public Time Off") que no cuentan como día laborable para nadie en la empresa. Días obligatorios marca fechas en las que, si un empleado toma tiempo personal, se le descuenta ese día obligatorio además de los días que pidió.',
          'Planes de acumulación define cómo un tipo de tiempo personal le va dando días a los empleados con el tiempo: un plan tiene una o más reglas escalonadas (por ejemplo, "después de 1 día: 1 día de vacaciones", "después de 4 años: 2 días", "después de 8 años: 3 días"), cada una con su propio límite máximo acumulable y su fecha de traspaso al siguiente periodo.',
        ],
      },
    ],
    technicalDoc: [
      {
        title: 'Arquitectura',
        paragraphs: [
          'Módulo `hr_holidays` (Odoo estándar), sin un addon propio de Estevez que lo reemplace. Se conecta con dos módulos custom: `hr_estevez` (extiende `hr.leave` y `hr.leave.type` con la lógica de periodos de vacaciones y Tiempo por Tiempo) y `hr_attendance_estevez` (agrega el campo `code_id` a `hr.leave.type`, usado por el dashboard de Asistencia y el reporte de nómina). `hr_incapacity` también depende de `hr_holidays` para crear ausencias desde las incapacidades.',
        ],
      },
      {
        title: 'Modelo de datos',
        items: [
          'hr.leave.type (extendido): `is_vacation` y `is_time_off_in_lieu` (de hr_estevez) marcan qué tipo de ausencia dispara la distribución por periodos de vacaciones o la creación automática de un registro de Tiempo por Tiempo; `code_id` (de hr_attendance_estevez) es el código corto que se muestra en el dashboard de puntualidad y en el reporte de nómina.',
          'hr.leave (extendido): `period_id` y `allocation_ids` guardan cómo se repartió una solicitud de vacaciones entre los periodos del empleado; `time_off_in_lieu_id` referencia el registro de Tiempo por Tiempo relacionado, si aplica.',
          'hr.leave.allocation: la asignación de días de un tipo a un empleado, con su propio estado de aprobación, independiente del de las solicitudes de ausencia.',
        ],
      },
      {
        title: 'Distribución automática por periodos',
        paragraphs: [
          'Al aprobar una ausencia de un tipo marcado `is_vacation`, hr_estevez sobrescribe la aprobación estándar para repartir los días solicitados entre los periodos de vacaciones del empleado (ver hr.vacation.period en el módulo de Empleados), empezando por el más antiguo con saldo disponible, y recalcula los días tomados/restantes de cada periodo afectado.',
        ],
      },
      {
        title: 'Tiempo por Tiempo (TXT)',
        paragraphs: [
          'Al aprobar una ausencia de un tipo marcado `is_time_off_in_lieu`, se crea automáticamente un registro de hr.time.off.in.lieu vinculado, ya aprobado. También es posible iniciar el trámite al revés: crear primero el TXT (en el módulo de Empleados) y que genere la ausencia correspondiente aquí.',
        ],
      },
      {
        title: 'Estado actual',
        statusItems: [
          { label: 'Solicitud y aprobación estándar (uno o dos niveles)', tone: 'done' },
          { label: 'Asignaciones de días con su propio flujo de aprobación', tone: 'done' },
          { label: 'Distribución automática por periodos de vacaciones', tone: 'done' },
          { label: 'Creación automática de Tiempo por Tiempo al aprobar una ausencia TXT', tone: 'done' },
          {
            label: 'Catálogo de tipos con Es Vacación / Es Tiempo por Tiempo marcados',
            text: 'En este ambiente de prueba, los 7 tipos existentes son los que trae Odoo por demo — ninguno tiene aún esas casillas marcadas, así que la distribución automática y el TXT automático no se activan hasta configurarlos.',
            tone: 'partial',
          },
          { label: 'Integración con Incapacidades', text: 'Verificada por código; no se probó en vivo en este recorrido.', tone: 'partial' },
        ],
      },
    ],
    manualOverview: {
      roleColumns: ['Empleado', 'Jefe directo / Encargado de Tiempo Personal'],
      rows: [
        { capability: 'Solicitar mi propio tiempo personal', values: ['Sí', 'Sí (lo propio)'] },
        { capability: 'Ver el calendario de mi equipo', values: ['Sí', 'Sí'] },
        { capability: 'Aprobar/rechazar solicitudes de otros', values: ['—', 'Sí'] },
        { capability: 'Aprobar asignaciones de días', values: ['—', 'Sí'] },
        { capability: 'Configurar tipos de tiempo personal', values: ['—', 'Sí'] },
      ],
    },
    userManual: [
      {
        id: 'empleado-tiempo',
        name: 'Empleado',
        summary:
          'Solicita su propio tiempo personal y consulta su calendario y el de su equipo.',
        steps: [
          {
            title: 'Mi tiempo',
            description: [
              'El tablero muestra un calendario del año con los días ya validados, por aprobar o rechazados (según la leyenda de colores), y cuántas solicitudes están pendientes de respuesta. Desde aquí, "Nuevo" abre el formulario de solicitud.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/empleado-tiempo/01-mi-tiempo-calendario.jpg',
                width: 1519,
                height: 784,
                alt: 'Calendario anual de Mi tiempo con la leyenda de Validado, Por aprobar y Rechazado',
              },
            ],
          },
          {
            title: 'Solicitar tiempo personal',
            description: [
              'Se elige el Tipo de tiempo personal y las fechas; si el tipo lo requiere, aparece la sección "Distribución por Períodos" mostrando de qué periodo(s) de vacaciones se descontarán los días antes de guardar. También se puede adjuntar un justificante y agregar una descripción.',
            ],
            businessRules: [
              'Si el tipo elegido "Necesita asignación" y el empleado no tiene suficientes días asignados y aprobados, la solicitud no se puede completar hasta contar con esa asignación.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/empleado-tiempo/02-solicitar-tiempo-personal.jpg',
                width: 1568,
                height: 764,
                alt: 'Formulario Nuevo tiempo personal con tipo, fechas y la tabla de Distribución por Períodos',
              },
            ],
          },
        ],
      },
      {
        id: 'encargado-tiempo',
        name: 'Jefe directo / Encargado de Tiempo Personal',
        summary:
          'Aprueba las solicitudes de ausencia y las asignaciones de días de su equipo, y configura los tipos de tiempo personal, planes de acumulación y días festivos de la empresa.',
        steps: [
          {
            title: 'Aprobar solicitudes (uno o dos niveles)',
            description: [
              'Gestión → Tiempo personal, filtrado por "Esperándome", lista las solicitudes donde toca actuar. Una solicitud en su primer nivel muestra el badge "Por aprobar" con el botón "Aprobar"; si el tipo requiere una segunda validación, después de la primera aprobación pasa a "Segunda aprobación" con el botón "Validar".',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/01-aprobacion-dos-niveles.jpg',
                width: 1519,
                height: 784,
                alt: 'Listado de tiempo personal con una solicitud Por aprobar y otra en Segunda aprobación',
              },
            ],
          },
          {
            title: 'Aprobar asignaciones de días',
            description: [
              'Gestión → Asignaciones lista las asignaciones de días pendientes de aprobar para el equipo, con botones directos de Aprobar/Rechazar por fila.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/02-asignaciones-pendientes.jpg',
                width: 1519,
                height: 784,
                alt: 'Listado de asignaciones de días pendientes de aprobar',
              },
            ],
          },
          {
            title: 'Calendario del equipo',
            description: [
              'Información general muestra el calendario mensual de todo el equipo, coloreado por estado — útil antes de aprobar, para ver si varias personas coinciden en las mismas fechas.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/03-calendario-equipo.jpg',
                width: 1519,
                height: 784,
                alt: 'Calendario mensual del equipo con las ausencias de cada persona',
              },
            ],
          },
          {
            title: 'Configurar tipos de tiempo personal',
            description: [
              'Configuración → Tipos de tiempo personal lista los tipos existentes (Tiempo personal pagado, Por enfermedad, Sin pagar, Días compensatorios, Horas extra, Permisos por paternidad/maternidad, Tiempo personal en capacitación) con su nivel de aprobación.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/04-tipos-tiempo-personal.jpg',
                width: 1519,
                height: 784,
                alt: 'Listado de los 7 tipos de tiempo personal configurados',
              },
            ],
          },
          {
            title: 'Detalle de un tipo de tiempo personal',
            description: [
              'Cada tipo define: si necesita asignación previa, si es de un día completo u horas, su nivel de aprobación, quién queda notificado como encargado, y las casillas propias de Estevez — "Es Vacación" y "Es Tiempo por Tiempo" (activan la distribución por periodos y el TXT automático) y "Código Para Reportes" (el código corto que aparece en el dashboard de Asistencia y en el reporte de nómina).',
            ],
            businessRules: [
              'Si "Es Vacación" y "Es Tiempo por Tiempo" quedan sin marcar en un tipo, las ausencias de ese tipo se aprueban con el flujo estándar de Odoo, sin la distribución por periodos ni la creación automática de TXT.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/05-tipo-configuracion.jpg',
                width: 1519,
                height: 784,
                alt: 'Formulario de un tipo de tiempo personal con Código Para Reportes, Es Vacación y Es Tiempo por Tiempo',
              },
            ],
          },
          {
            title: 'Consultar reportes',
            description: [
              'Reportes → Por empleado agrupa las ausencias del equipo por empleado y tipo, con filtros de estado (Por aprobar, Aprobado, Segunda aprobación) y departamento.',
              'Reportes → Balance arma una tabla dinámica con un empleado por fila y un tipo de tiempo personal por columna, mostrando días y horas planeados/tomados de cada uno.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/06-reporte-por-empleado.jpg',
                width: 1568,
                height: 764,
                alt: 'Reporte Por empleado agrupado por tipo de tiempo personal',
              },
              {
                src: 'products/odoo/manual/encargado-tiempo/07-reporte-balance.jpg',
                width: 1568,
                height: 764,
                alt: 'Reporte Balance en tabla dinámica con días y horas por empleado y tipo',
              },
            ],
          },
          {
            title: 'Planes de acumulación, días festivos y días obligatorios',
            description: [
              'Configuración → Planes de acumulación define reglas escalonadas de cómo un tipo de tiempo personal le da días a los empleados según su antigüedad (por ejemplo: 1 día tras el primer día trabajado, 2 días a los 4 años, 3 días a los 8 años), cada regla con su propio límite acumulable y fecha de traspaso.',
              'Configuración → Días festivos y Días obligatorios definen fechas especiales: un día festivo no cuenta como laborable para nadie; un día obligatorio descuenta ese día además de los solicitados si el empleado toma tiempo personal que lo cubre.',
            ],
            screenshots: [
              {
                src: 'products/odoo/manual/encargado-tiempo/08-plan-acumulacion.jpg',
                width: 1568,
                height: 764,
                alt: 'Plan de acumulación con reglas escalonadas por años de antigüedad',
              },
            ],
          },
        ],
      },
    ],
    manualGuides: [
      {
        id: 'solicitar-tiempo-personal',
        title: 'Solicitar vacaciones u otro tiempo personal',
        role: 'Empleado',
        summary: 'Pedir días de ausencia de cualquier tipo configurado.',
        steps: [
          {
            title: 'Abrir la solicitud',
            description: 'Desde Mi tiempo, presiona "Nuevo".',
          },
          {
            title: 'Completar el formulario',
            description:
              'Elige el Tipo de tiempo personal y el rango de fechas. Si aparece la Distribución por Períodos, revísala antes de guardar; agrega una descripción o justificante si hace falta.',
          },
          {
            title: 'Guardar y esperar aprobación',
            description:
              'La solicitud queda "Por aprobar" hasta que tu jefe directo (y, si el tipo lo requiere, después el encargado de tiempo personal) la valide.',
          },
        ],
      },
      {
        id: 'aprobar-tiempo-personal',
        title: 'Aprobar una solicitud de tiempo personal',
        role: 'Jefe directo / Encargado de Tiempo Personal',
        summary: 'Resolver una solicitud de tu equipo, en uno o dos pasos según el tipo.',
        steps: [
          {
            title: 'Ubicar la solicitud',
            description:
              'Gestión → Tiempo personal, filtro "Esperándome" — ahí aparecen solo las solicitudes donde te toca actuar a ti.',
          },
          {
            title: 'Aprobar o validar',
            description:
              'Si está "Por aprobar", presiona "Aprobar". Si el tipo requiere doble validación y ya pasó el primer paso, verás "Segunda aprobación" con el botón "Validar" — ese es el paso final.',
          },
        ],
      },
    ],
  },
];

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly products = signal<Product[]>(PRODUCTS);
  private readonly families = signal<ProductFamily[]>(PRODUCT_FAMILIES);

  readonly allProducts = this.products.asReadonly();

  /**
   * Primer nivel del catálogo (inicio, listado y sidebar): cada producto suelto y cada familia una
   * sola vez, en el orden en que aparece su primer módulo en `PRODUCTS`.
   */
  readonly catalog = computed<CatalogEntry[]>(() => {
    const entries: CatalogEntry[] = [];
    const familyIndex = new Map<string, number>();

    for (const product of this.products()) {
      const family = product.familySlug ? this.findFamilyBySlug(product.familySlug) : undefined;
      if (!family) {
        entries.push({ kind: 'product', slug: product.slug, product });
        continue;
      }
      const index = familyIndex.get(family.slug);
      if (index === undefined) {
        familyIndex.set(family.slug, entries.length);
        entries.push({ kind: 'family', slug: family.slug, family, modules: [product] });
      } else {
        const entry = entries[index];
        if (entry.kind === 'family') {
          entries[index] = { ...entry, modules: [...entry.modules, product] };
        }
      }
    }

    return entries;
  });

  /** Tareas frecuentes para los accesos rápidos del inicio, en el orden de `PRODUCTS`. */
  readonly featuredGuides = computed<FeaturedGuide[]>(() =>
    this.products().flatMap((product) =>
      (product.manualGuides ?? []).flatMap((guide) =>
        guide.featuredLabel
          ? [
              {
                id: `${product.slug}-${guide.id}`,
                label: guide.featuredLabel,
                title: guide.title,
                productLabel: product.moduleName ?? product.name,
                routerLink: ['/productos', product.slug, 'manual'],
                fragment: `guia-${guide.id}`,
              },
            ]
          : [],
      ),
    ),
  );

  findBySlug(slug: string): Product | undefined {
    return this.products().find((product) => product.slug === slug);
  }

  findFamilyBySlug(slug: string): ProductFamily | undefined {
    return this.families().find((family) => family.slug === slug);
  }

  modulesOf(familySlug: string): Product[] {
    return this.products().filter((product) => product.familySlug === familySlug);
  }
}
