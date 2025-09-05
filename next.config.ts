import type { NextConfig } from 'next';

// Configuración de dominios permitidos para imágenes
const ALLOWED_IMAGE_DOMAINS = [
  'localhost',
  'tudominio.com',
  '*.tudominio.com',
  process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/^https?:\/\//, '').split(
    '/'
  )[0],
].filter(Boolean) as string[];

// Configuración de CORS
const CORS_ORIGIN =
  process.env.NODE_ENV === 'production'
    ? ['https://tudominio.com', 'https://*.tudominio.com']
    : ['http://localhost:3000', 'http://localhost:3001'];

const nextConfig: NextConfig = {
  // Habilitar React Strict Mode para desarrollo
  reactStrictMode: false,

  // Deshabilitar linting durante el build para desarrollo
  eslint: {
    ignoreDuringBuilds: true,
  },

  // Configuración de imágenes
  images: {
    domains: ALLOWED_IMAGE_DOMAINS,
    minimumCacheTTL: 60, // 1 minuto
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Configuración de imágenes remotas
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },

  // Configuración de encabezados HTTP
  async headers() {
    const securityHeaders = [
      // Prevenir MIME type sniffing
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      // Prevenir clickjacking
      {
        key: 'X-Frame-Options',
        value: 'DENY',
      },
      // XSS Protection
      {
        key: 'X-XSS-Protection',
        value: '1; mode=block',
      },
      // Referrer Policy
      {
        key: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
      },
      // Permissions Policy
      {
        key: 'Permissions-Policy',
        value: 'camera=(), microphone=(), geolocation=()',
      },
      // Content Security Policy
      {
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.gstatic.com",
          "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net https://www.gstatic.com",
          "img-src 'self' data: blob: https://*.supabase.co",
          "font-src 'self' data: https://fonts.gstatic.com",
          "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
          "frame-ancestors 'none'",
          "form-action 'self'",
          "base-uri 'self'",
        ].join('; '),
      },
    ];

    const corsHeaders = [
      {
        key: 'Access-Control-Allow-Credentials',
        value: 'true',
      },
      {
        key: 'Access-Control-Allow-Origin',
        value: CORS_ORIGIN.join(', '),
      },
      {
        key: 'Access-Control-Allow-Methods',
        value: 'GET, OPTIONS, PATCH, DELETE, POST, PUT',
      },
      {
        key: 'Access-Control-Allow-Headers',
        value: [
          'X-CSRF-Token',
          'X-Requested-With',
          'Accept',
          'Accept-Version',
          'Content-Length',
          'Content-MD5',
          'Content-Type',
          'Date',
          'X-Api-Version',
          'Authorization',
          'Range',
          'Content-Range',
        ].join(', '),
      },
      // Expose headers for CORS
      {
        key: 'Access-Control-Expose-Headers',
        value: 'Content-Length, Content-Range',
      },
    ];

    return [
      // Aplicar a todas las rutas
      {
        source: '/:path*',
        headers: [...securityHeaders, ...corsHeaders],
      },
      // Configuración específica para rutas de autenticación
      {
        source: '/auth/:path*',
        headers: [
          ...securityHeaders,
          ...corsHeaders,
          // Cache control para rutas de autenticación
          {
            key: 'Cache-Control',
            value: 'no-store, max-age=0',
          },
        ],
      },
    ];
  },

  // Configuración de webpack
  webpack: (config, { isServer, dev }) => {
    // Configuraciones personalizadas de webpack
    if (!isServer) {
      // Configuración para el cliente
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
      };
    }

    // Añadir reglas para archivos de fuentes y otros assets
    config.module.rules.push({
      test: /\.(woff|woff2|eot|ttf|otf)$/i,
      type: 'asset/resource',
    });

    return config;
  },

  // Configuración de compresión
  compress: true,

  // Configuración de rewrites
  async rewrites() {
    return [
      // Rewrites para API si es necesario
      {
        source: '/api/:path*',
        destination: '/api/:path*',
      },
    ];
  },

  // Configuración de redirecciones
  async redirects() {
    return [
      // Redirecciones de ejemplo
      {
        source: '/old-dashboard',
        destination: '/dashboard',
        permanent: true,
      },
    ];
  },

  // Configuración de logging
  logging: {
    fetches: {
      fullUrl: true,
    },
  },

  // Configuración experimental
  experimental: {
    // Opciones experimentales pueden ir aquí
    // Por ejemplo: appDir: true,
  },
};

export default nextConfig;
