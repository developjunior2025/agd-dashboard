# DESIGN SYSTEM — Marketplace Industrial

> Guía completa para replicar la paleta, tipografía, estructura y stack de este proyecto.

---

## 1. STACK TECNOLÓGICO

| Capa             | Tecnología                   | Versión |
| ---------------- | ---------------------------- | ------- |
| Framework        | Next.js (App Router)         | 16.2.4  |
| UI Library       | React                        | 19.2.4  |
| Estilos          | Tailwind CSS                 | v4      |
| Componentes base | shadcn/ui + Radix UI         | latest  |
| Iconos           | Lucide React                 | latest  |
| Formularios      | React Hook Form + Zod        | latest  |
| Data fetching    | TanStack Query (React Query) | v5      |
| Animaciones      | Framer Motion                | v12     |
| Mapas            | Leaflet + React Leaflet      | v5      |
| Charts           | Recharts                     | v3      |
| Notificaciones   | Sonner                       | latest  |
| Temas            | next-themes                  | latest  |
| Fechas           | date-fns                     | v4      |
| HTTP             | Axios                        | latest  |

### Inicializar un proyecto nuevo con este stack

```bash
# 1. Crear proyecto Next.js
npx create-next-app@latest mi-proyecto --typescript --tailwind --app --src-dir

# 2. Instalar shadcn/ui
npx shadcn@latest init

# 3. Instalar dependencias principales
npm install @tanstack/react-query axios react-hook-form @hookform/resolvers zod
npm install framer-motion lucide-react sonner next-themes date-fns
npm install leaflet react-leaflet @types/leaflet
npm install recharts
npm install tw-animate-css
```

---

## 2. CONFIGURACIÓN TAILWIND CSS v4

En Tailwind v4 no existe `tailwind.config.js` — todo va en `globals.css` con `@theme`.

### `src/app/globals.css` — copia exacta

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

@theme {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-surface: var(--surface);
  --color-steel: var(--steel);
  --color-dark: var(--dark);
  --color-success: var(--success);
  --color-warning: var(--warning);
  --color-danger: var(--danger);
  --color-info: var(--info);
  --color-link: var(--link);
  --color-star: var(--star);

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;

  --shadow-xs: 0 1px 2px rgba(45, 46, 47, 0.06);
  --shadow-sm: 0 2px 8px rgba(45, 46, 47, 0.08);
  --shadow-md: 0 4px 16px rgba(45, 46, 47, 0.12);
  --shadow-lg: 0 8px 32px rgba(45, 46, 47, 0.16);
  --shadow-xl: 0 16px 48px rgba(45, 46, 47, 0.2);
}

:root {
  --background: #f5f5f5;
  --foreground: #2d2e2f;

  --primary: #d32323;
  --primary-foreground: #ffffff;

  --accent: #2d2e2f;
  --accent-foreground: #ffffff;

  --surface: #ffffff;
  --steel: #5c6370;
  --dark: #1a1a2e;

  --success: #27ae60;
  --warning: #f39c12;
  --danger: #e74c3c;
  --info: #0073bb;
  --link: #0073bb;
  --star: #f15c00;

  --card: #ffffff;
  --card-foreground: #2d2e2f;
  --popover: #ffffff;
  --popover-foreground: #2d2e2f;
  --secondary: #f5f5f5;
  --secondary-foreground: #2d2e2f;
  --muted: #f5f5f5;
  --muted-foreground: #5c6370;
  --border: #ebebeb;
  --input: #ebebeb;
  --ring: #d32323;
}

[data-theme="dark"] {
  --background: #1a1a2e;
  --foreground: #f5f5f5;

  --primary: #d32323;
  --primary-foreground: #ffffff;

  --accent: #f5f5f5;
  --accent-foreground: #1a1a2e;

  --surface: #2d2e2f;
  --steel: #9099a6;
  --dark: #f5f5f5;

  --card: #2d2e2f;
  --card-foreground: #f5f5f5;
  --popover: #2d2e2f;
  --popover-foreground: #f5f5f5;
  --secondary: #1a1a2e;
  --secondary-foreground: #f5f5f5;
  --muted: #1a1a2e;
  --muted-foreground: #9099a6;
  --border: #333333;
  --input: #333333;
  --ring: #d32323;
}

body {
  background-color: var(--background);
  color: var(--foreground);
  font-family: var(--font-dm-sans), sans-serif;
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--font-barlow), sans-serif;
  font-weight: 700;
}

@layer base {
  * {
    border-color: var(--border);
  }
}
```

---

## 3. PALETA DE COLORES

### 3.1 Tokens principales

| Token                | Valor (light) | Valor (dark) | Uso                          |
| -------------------- | ------------- | ------------ | ---------------------------- |
| `--primary`          | `#D32323`     | `#D32323`    | CTAs, botones, links activos |
| `--background`       | `#F5F5F5`     | `#1A1A2E`    | Fondo de páginas             |
| `--foreground`       | `#2D2E2F`     | `#F5F5F5`    | Texto principal              |
| `--surface`          | `#FFFFFF`     | `#2D2E2F`    | Fondo de cards y panels      |
| `--steel`            | `#5C6370`     | `#9099A6`    | Texto secundario, subtítulos |
| `--dark`             | `#1A1A2E`     | `#F5F5F5`    | Texto heavy, headers         |
| `--border`           | `#EBEBEB`     | `#333333`    | Bordes generales             |
| `--muted-foreground` | `#5C6370`     | `#9099A6`    | Placeholders, metadatos      |
| `--star`             | `#F15C00`     | `#F15C00`    | Rating stars                 |
| `--success`          | `#27AE60`     | —            | Confirmaciones               |
| `--warning`          | `#F39C12`     | —            | Advertencias                 |
| `--danger`           | `#E74C3C`     | —            | Errores                      |
| `--info` / `--link`  | `#0073BB`     | —            | Info, hipervínculos          |

### 3.2 Uso en clases Tailwind

```tsx
// Fondo primario
<div className="bg-primary text-primary-foreground" />

// Superficie (card)
<div className="bg-surface text-foreground border border-border" />

// Texto secundario
<p className="text-steel" />

// Estado éxito
<span className="text-success bg-success/10" />

// Rating star
<Star className="text-star fill-star" />
```

---

## 4. TIPOGRAFÍA

### 4.1 Fuentes utilizadas

| Fuente               | Uso                                              | Pesos         |
| -------------------- | ------------------------------------------------ | ------------- |
| **Barlow Condensed** | Títulos (`h1`–`h6`), nombres de producto, heroes | 600, 700, 800 |
| **DM Sans**          | Cuerpo, UI general, botones, labels              | 400, 500, 600 |
| **JetBrains Mono**   | Especificaciones técnicas, códigos               | 400, 500      |

### 4.2 Configuración en `layout.tsx`

```tsx
import { Barlow_Condensed, DM_Sans, JetBrains_Mono } from "next/font/google";

const barlow = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-barlow",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
});

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body
        className={`${barlow.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
      >
        {children}
      </body>
    </html>
  );
}
```

### 4.3 Escala tipográfica

| Elemento             | Fuente           | Tamaño | Peso | Clase Tailwind                                              |
| -------------------- | ---------------- | ------ | ---- | ----------------------------------------------------------- |
| Hero title           | Barlow Condensed | 48px   | 800  | `font-[family-name:var(--font-barlow)] text-5xl font-black` |
| Título de producto   | Barlow Condensed | 24px   | 700  | `font-[family-name:var(--font-barlow)] text-2xl font-bold`  |
| Precio               | DM Sans          | 22px   | 700  | `text-[22px] font-bold text-primary`                        |
| Cuerpo               | DM Sans          | 15px   | 400  | `text-[15px] text-steel`                                    |
| Label                | DM Sans          | 13px   | 500  | `text-[13px] font-medium`                                   |
| Spec técnica         | JetBrains Mono   | 13px   | 400  | `font-[family-name:var(--font-jetbrains)] text-[13px]`      |
| Metadata / timestamp | DM Sans          | 12px   | 400  | `text-xs text-muted-foreground`                             |

---

## 5. ESTRUCTURA DE CARPETAS (Next.js App Router)

```
src/
├── app/
│   ├── layout.tsx              # Root layout con fuentes y providers
│   ├── globals.css             # Tokens de diseño y Tailwind config
│   ├── page.tsx                # Landing page
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── marketplace/
│   │   ├── page.tsx            # Listado con filtros
│   │   └── [slug]/page.tsx     # Detalle de producto
│   ├── company/
│   │   └── [slug]/page.tsx     # Perfil de empresa
│   └── dashboard/
│       ├── layout.tsx          # Layout con sidebar
│       ├── page.tsx            # Home del dashboard
│       ├── inventory/          # CRUD de productos
│       ├── quotes/             # Cotizaciones
│       ├── messages/           # Mensajes
│       ├── settings/           # Configuración
│       └── admin/              # Panel superadmin
│           ├── users/
│           ├── companies/
│           ├── categories/
│           ├── brands/
│           └── reports/
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── header.tsx
│   ├── footer.tsx
│   ├── product-card.tsx
│   ├── company-card.tsx
│   └── ...
├── context/
│   └── auth-context.tsx
├── lib/
│   └── utils.ts                # cn() helper
└── services/
    ├── auth.service.ts
    ├── products.service.ts
    └── ...
```

---

## 6. COMPONENTES CLAVE

### 6.1 `components/ui/` — shadcn components usados

Instalar con `npx shadcn@latest add [component]`:

```bash
npx shadcn@latest add button input label card badge
npx shadcn@latest add dialog sheet popover tooltip
npx shadcn@latest add select checkbox radio-group
npx shadcn@latest add tabs separator avatar
npx shadcn@latest add dropdown-menu command
npx shadcn@latest add form  # integra react-hook-form
```

### 6.2 Patrones de componentes

#### Card de producto

```tsx
// Patrón base de product-card
<div
  className="bg-surface border border-border rounded-lg overflow-hidden
                shadow-[var(--shadow-sm)] hover:shadow-[var(--shadow-md)]
                hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
>
  <div className="aspect-video relative overflow-hidden">
    <img src={imageUrl} className="w-full h-full object-cover" />
    <Badge className="absolute top-2 right-2">Verificado</Badge>
  </div>
  <div className="p-4 space-y-2">
    <h3 className="font-[family-name:var(--font-barlow)] font-bold text-xl leading-tight">
      {product.title}
    </h3>
    <p className="text-steel text-sm">
      {product.company} · {product.city}
    </p>
    <p className="text-primary font-bold text-xl">
      ${product.price.toLocaleString()} USD
    </p>
    <Button className="w-full bg-primary hover:bg-primary/90 text-white">
      Cotizar ahora
    </Button>
  </div>
</div>
```

#### Badge de condición

```tsx
const conditionStyles = {
  NEW: "bg-green-50  text-success  border-success/20",
  USED: "bg-yellow-50 text-warning  border-warning/20",
  REFURBISHED: "bg-blue-50   text-info     border-info/20",
};

<span
  className={`text-xs font-semibold px-2 py-0.5 rounded border ${conditionStyles[condition]}`}
>
  {condition}
</span>;
```

#### Layout de página con sidebar (dashboard)

```tsx
<div className="flex min-h-screen bg-background">
  {/* Sidebar */}
  <aside className="w-64 bg-dark text-white flex-shrink-0">
    {/* nav items */}
  </aside>
  {/* Main */}
  <main className="flex-1 p-6 overflow-auto">{children}</main>
</div>
```

---

## 7. CONFIGURACIÓN `next.config.ts`

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    dangerouslyAllowSVG: true,
  },
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
```

---

## 8. PROVIDERS EN `layout.tsx`

```tsx
import { ThemeProvider } from "next-themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

// Root layout
export default function RootLayout({ children }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="data-theme" defaultTheme="light">
          <QueryClientProvider client={queryClient}>
            {children}
            <Toaster position="top-right" richColors />
          </QueryClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

---

## 9. RADIOS, SOMBRAS Y ESPACIADO

### Bordes redondeados (usar con `rounded-*` o directamente)

```
rounded-sm  → 4px   (badges, chips)
rounded-md  → 8px   (inputs, botones)
rounded-lg  → 12px  (cards)
rounded-xl  → 16px  (modales, panels)
```

### Sombras (usar con `shadow-[var(--shadow-*)]`)

```
--shadow-xs  → sutil, iconos
--shadow-sm  → cards en reposo
--shadow-md  → cards en hover, dropdowns
--shadow-lg  → modales, sheets
--shadow-xl  → drawers, overlays
```

### Grid de espaciado

Basado en múltiplos de 8px. Usar clases Tailwind estándar:
`p-1`=4px · `p-2`=8px · `p-3`=12px · `p-4`=16px · `p-6`=24px · `p-8`=32px

---

## 10. LAYOUT RESPONSIVE

| Breakpoint      | Ancho      | Grid                                 |
| --------------- | ---------- | ------------------------------------ |
| Mobile (`sm`)   | < 768px    | 1 columna, gutter 16px               |
| Tablet (`md`)   | 768–1279px | 2 columnas, gutter 20px              |
| Desktop (`lg`+) | ≥ 1280px   | 3–4 columnas, gutter 24px, max-w-7xl |

```tsx
// Grid de productos
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
```

```tsx
// Layout con filtros
<div className="flex gap-6">
  <aside className="hidden lg:block w-64 flex-shrink-0">Filtros</aside>
  <main className="flex-1 min-w-0">Resultados</main>
</div>
```

---

## 11. REFERENCIA DE COLORES — CHEAT SHEET

```
Acción / CTA        → text-primary        bg-primary
Texto principal     → text-foreground
Texto secundario    → text-steel
Texto inactivo      → text-muted-foreground
Fondo página        → bg-background
Fondo card          → bg-surface
Bordes              → border-border
Éxito               → text-success        bg-success/10
Error               → text-danger         bg-danger/10
Alerta              → text-warning        bg-warning/10
Info / links        → text-info           text-link
Stars               → text-star           fill-star
Dark header/sidebar → bg-dark
```

---

_Fuente de verdad del sistema de diseño. Todo componente nuevo debe seguir estos tokens antes de ser implementado._
