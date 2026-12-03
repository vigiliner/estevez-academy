// Fictitious data that replaces real people in the screenshots. Nothing here belongs to a real
// employee: names are common Mexican first names and surnames combined at random, and every
// identifier is made up (with a valid shape, so the screenshot still looks real).

export const FAKE_PEOPLE = [
  'Ana López Martínez',
  'Carlos Ramírez Soto',
  'María Fernanda Ruiz',
  'Jorge Hernández Vega',
  'Lucía Torres Navarro',
  'Miguel Ángel Castro',
  'Sofía Méndez Rojas',
  'Daniel Ortiz Salazar',
  'Valeria Gómez Ibarra',
  'Ricardo Flores Medina',
  'Paola Jiménez Cruz',
  'Andrés Morales Peña',
  'Gabriela Vargas Ríos',
  'Fernando Aguilar León',
  'Natalia Reyes Campos',
  'Luis Enrique Guzmán',
  'Diana Sánchez Ochoa',
  'Héctor Domínguez Lara',
  'Mariana Castillo Fuentes',
  'Roberto Núñez Delgado',
  'Claudia Romero Cabrera',
  'Eduardo Silva Miranda',
  'Alejandra Ponce Vázquez',
  'Óscar Cervantes Gil',
  'Karla Espinoza Molina',
  'Javier Rosales Acosta',
  'Patricia Luna Herrera',
  'Raúl Mendoza Bravo',
  'Verónica Paredes Solís',
  'Sergio Cordero Ávila',
];

/** First names only, to replace a lone first name ("Ana aprobó…"). */
export const FAKE_FIRST_NAMES = FAKE_PEOPLE.map((name) => name.split(' ')[0]);

export const FAKE_VALUES = {
  email: (i) => `colaborador${i + 1}@ejemplo.com`,
  phone: '+52 55 0000 0000',
  rfc: 'XAXX010101000',
  curp: 'XEXX010101HNEXXXA4',
  nss: '00000000000',
  clabe: '000000000000000000',
  money: '$ 0.00',
};

/**
 * Words that may appear in a real name but must not be replaced: the company, system users and
 * plain interface words. Compared in lowercase, without accents.
 */
export const NEVER_MASK = [
  'estevez',
  'jor',
  'servicios',
  'administrador',
  'administracion',
  'estevezbot',
  'odoo',
  'system',
  'public',
  'user',
  'usuario',
  'soporte',
  'recursos',
  'humanos',
  'talento',
  'empleado',
  'empleados',
  'vacaciones',
  'permiso',
  'permisos',
  'incapacidad',
  'tiempo',
  'personal',
  'nueva',
  'nuevo',
  'solicitud',
  'aprobada',
  'rechazada',
  'cancelada',
  'borrador',
];
