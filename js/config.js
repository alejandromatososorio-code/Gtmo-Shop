/* Gtmo Shop · configuración pública del inicio de sesión.
   Estos dos valores NO son secretos: van en el navegador por diseño.
   Cópialos de Supabase › Project Settings › API (URL del proyecto y clave «publishable»).
   Mientras estén vacíos, la tienda usa el registro local de antes (nombre + Gmail). */
window.GS_CFG={
  supabaseUrl:"",   /* ej.: https://abcdefgh.supabase.co */
  supabaseKey:""    /* ej.: sb_publishable_... */
};
