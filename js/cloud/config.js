/* Configuración de cuentas (Supabase).
   Con estos valores la app usa el proyecto de Supabase "Sistema de Quimica Estudio".
   Déjalos vacíos ('') para usar la app sin cuentas (el progreso se guarda en el navegador).
   En Vercel este archivo se genera en cada despliegue con scripts/build-config.js
   y en Render lo entrega server.js, ambos a partir de SUPABASE_URL y SUPABASE_ANON_KEY.
   La "anon key" es pública por diseño: la seguridad la dan las políticas RLS de la base de datos.
   NUNCA pongas aquí la service_role key. */
window.Q3_CONFIG = {
  supabaseUrl: 'https://jxcfqtvrrfbzjqkebwao.supabase.co',
  supabaseAnonKey: 'sb_publishable_U1-HoBBKS0ns3eNdQMbGkg_0Qlk-Vpy',
  apiUrl: ''
};
