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
  'Adriana Montes Quiroz',
  'Benjamín Treviño Lozano',
  'Carolina Bustamante Rey',
  'Diego Valenzuela Pardo',
  'Elena Arriaga Cortés',
  'Francisco Galindo Mora',
  'Guadalupe Serrano Pineda',
  'Hugo Zamora Villalobos',
  'Isabel Quintero Ramos',
  'Joaquín Barrera Olmos',
  'Laura Cisneros Durán',
  'Manuel Escobar Tapia',
  'Norma Figueroa Lugo',
  'Pablo Granados Cano',
  'Rebeca Ibáñez Salas',
  'Samuel Jaramillo Toledo',
  'Teresa Lozada Murillo',
  'Ulises Maldonado Prieto',
  'Vanesa Nava Corona',
  'Arturo Olvera Sáenz',
  'Brenda Pacheco Rivas',
  'César Quiroga Bernal',
  'Daniela Robles Esquivel',
  'Emilio Santana Garza',
  'Fabiola Tovar Meza',
  'Gerardo Uribe Carrillo',
  'Itzel Villarreal Rosas',
  'Jaime Zúñiga Orozco',
  'Lorena Alcalá Becerra',
  'Mauricio Bravo Cárdenas',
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
  imssFolio: 'XB 000000',
  employeeNumber: '00012345',
};

/**
 * Personal fields that are ALWAYS replaced by field name (`.o_field_widget[name=…]`), whatever
 * they contain: addresses, emergency contacts, spouse, licenses… are not in the people list, so
 * the name and pattern barriers alone would not catch them. Values are fictitious.
 */
export const FIELD_FAKES = {
  private_street: 'Av. Ejemplo',
  private_street2: '100',
  private_colonia: 'Centro',
  private_zip: '00000',
  fiscal_zip: '00000',
  municipality_id: 'Municipio',
  private_email: 'colaborador@ejemplo.com',
  private_phone: '+52 55 0000 0000',
  work_phone: '+52 55 0000 0000',
  mobile_phone: '+52 55 0000 0000',
  work_email: 'colaborador@ejemplo.com',
  birthday: '01/01/1990',
  age: '35',
  voter_key: 'XXXXXX00000000X000',
  infonavit: '0000000000',
  license_number: 'LIC000000',
  license_expiration_date: '01/01/2030',
  emergency_contact: 'Contacto de ejemplo',
  emergency_phone: '+52 55 0000 0000',
  emergency_contact_2: 'Contacto de ejemplo',
  emergency_phone_2: '+52 55 0000 0000',
  spouse_complete_name: 'Nombre de ejemplo',
  account_number: '0000000000',
  bank_account: '0000000000',
  clabe: '000000000000000000',
  rfc: 'XAXX010101000',
  curp: 'XEXX010101HNEXXXA4',
  nss: '00000000000',
  employee_number: '00012345',
  barcode: '00012345',
  visa_no: 'X0000000',
  permit_no: 'X0000000',
  imss_folio: 'XB 000000',
  wage: '$ 0.00',
  partner_phone: '+52 55 0000 0000',
  email_from: 'candidato@ejemplo.com',
  patient_name: 'Paciente de ejemplo',
  // Attendance: where and from which device someone checked in.
  in_latitude: '19.4326',
  in_longitude: '-99.1332',
  out_latitude: '19.4326',
  out_longitude: '-99.1332',
  in_ip_address: '0.0.0.0',
  out_ip_address: '0.0.0.0',
  ip_address: '0.0.0.0',
  latitude: '19.4326',
  longitude: '-99.1332',
  registro_patronal_id: 'X0000000000 - Durango',
};

/**
 * Free texts about what happened to a person, replaced by CSS selector (they are not a field and
 * have no pattern): the excerpt of each administrative record in the employee's Actas tab.
 */
export const TEXT_FAKES = {
  '.o_emp_memo_body > p': 'Hechos de ejemplo: qué pasó, cuándo, dónde y quién estuvo presente.',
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
  // Placeholders of the employee form ("Nombre del primer / segundo contacto").
  'primer',
  'primero',
  'segundo',
  // Interface words that are also surnames or test users in Odoo ("Prueba de Manejo",
  // "Fuentes que funcionan"). A full name with them is still masked.
  'prueba',
  'pruebas',
  'fuente',
  'fuentes',
  // The company's main site, "Filiberto 46" (a public address), is also a first name.
  'filiberto',
  // "marcó" (checked in) is everywhere in Asistencia; Marco is also a first name.
  'marco',
];
