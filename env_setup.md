# Configuración de Variables de Entorno

Para que la autenticación funcione correctamente, necesitas crear un archivo `.env.local` en la raíz del proyecto con las siguientes variables:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://rwqjcuvyflnfjdjcelas.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ3cWpjdXZ5ZmxuZmpkamNlbGFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAyOTkwNjcsImV4cCI6MjA2NTg3NTA2N30.c1miRJVU6j_NMWfz2ygfIvHC5iQLPeB9my4MQxAVU_Y
```

## Pasos para configurar:

1. Crea un archivo llamado `.env.local` en la raíz del proyecto (al mismo nivel que `package.json`)
2. Copia y pega las variables de entorno de arriba
3. Guarda el archivo
4. Reinicia el servidor de desarrollo

## Verificación:

Después de crear el archivo `.env.local`, puedes verificar que las variables estén cargadas correctamente ejecutando:

```bash
npm run dev
```

Si ves errores relacionados con las variables de entorno, asegúrate de que el archivo `.env.local` esté en la ubicación correcta y que no tenga espacios extra o caracteres especiales. 