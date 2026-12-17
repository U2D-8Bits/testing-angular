# Gestión de productos financieros

Aplicación web desarrollada con Angular 22 para consultar y administrar productos financieros. La interfaz permite buscar y paginar el catálogo, registrar productos, editar sus datos y eliminarlos mediante una confirmación.

## Funcionalidades

- Consulta del catálogo con búsqueda y selector de filas por página.
- Registro y edición de productos con validación del formulario y verificación de disponibilidad del identificador.
- Eliminación desde el menú de acciones de cada fila, con confirmación antes de borrar.
- Indicadores skeleton reutilizables durante la carga de datos.
- Navegación entre el catálogo y el formulario; el tamaño de página se conserva mientras la aplicación está abierta.

## Requisitos

- Node.js y npm.
- El backend de productos ejecutándose en `http://localhost:3002` para utilizar las operaciones que consultan o modifican datos.

El proxy de desarrollo, definido en `src/proxy.conf.json`, reenvía las solicitudes `/bp/**` a `http://localhost:3002`. El servicio de productos utiliza la ruta `/bp/products`.

## Instalación y ejecución

Instala las dependencias:

```bash
npm install
```

Inicia el servidor de desarrollo:

```bash
npm start
```

Abre `http://localhost:4200/home-products` para ver el catálogo. El formulario está disponible en `/product-action` para registrar un producto y en `/product-action/:id` para editarlo.

## Arquitectura del proyecto

La aplicación organiza el código por capas dentro de `src/app`:

- `domain`: entidades, modelos y contratos del dominio.
- `application`: casos de uso, interactors, repositorios y mappers.
- `infrastructure`: adaptadores HTTP y configuración de inyección de dependencias.
- `presentation`: páginas, componentes reutilizables y estado de interfaz.

Las páginas se cargan de forma diferida desde `src/app/presentation/pages/pages.routes.ts`.

## Build

Genera la versión de producción en `dist/`:

```bash
npm run build
```

## Pruebas

Las pruebas unitarias se ejecutan con Jest y generan el informe en `coverage/`:

```bash
npm test
```

La configuración exige al menos un 90 % de cobertura en statements, branches, functions y lines. Para ejecutar Jest en modo watch:

```bash
npm run test:watch
```
