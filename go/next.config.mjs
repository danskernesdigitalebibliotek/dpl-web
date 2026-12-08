import path from "path"
import { env } from "process"
import { fileURLToPath } from "url"

// Force singleton instances of packages that hold React/QueryClient context.
// Workspace packages (e.g. dpl-service-layer) resolve through their symlink
// to their own directory, whose node_modules holds their own dev copies of
// these. Without the aliases those copies load as a second instance at
// runtime, which breaks any React context (QueryClientContext, etc.) shared
// across the boundary. tsconfig.json mirrors this for @tanstack/react-query
// types.
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const singletonModules = ["react", "react-dom", "@tanstack/react-query"]
// Turbopack expects paths relative to the project root (no leading slash).
const turbopackAliases = Object.fromEntries(singletonModules.map(m => [m, `./node_modules/${m}`]))
// Webpack accepts absolute paths.
const webpackAliases = Object.fromEntries(
  singletonModules.map(m => [m, path.resolve(__dirname, "node_modules", m)])
)

function dynamicAllowedHostnames() {
  const allowed = []

  // While testing, we allow all host names to avoid errors while using mocked responses.
  if (env.NODE_ENV !== "production") {
    allowed.push({
      protocol: "https",
      hostname: "**",
      pathname: "/**",
    })
  } else if (env.DPL_CMS_BASE_URL) {
    // Allow images which originate from set DPL CMS hostname
    // Strip protocol from url, as remotePatterns only supports hostnames
    allowed.push({
      protocol: "https",
      hostname: env.DPL_CMS_BASE_URL.replace(/^https?:\/\//, ""),
      pathname: "/**",
    })
  }

  return allowed
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@danskernesdigitalebibliotek/dpl-service-layer"],
  cacheComponents: true,
  // Public outside release builds, as the code is open source. build:stage1
  // removes the WeDoBooks maps, which may not be redistributed, and release
  // images drop all maps (lagoon/stage1.dockerfile).
  productionBrowserSourceMaps: true,
  experimental: {
    // Read by --enable-source-maps in lagoon/start.sh, so logged stack traces
    // point at the original source. Server maps are never served over HTTP.
    serverSourceMaps: true,
  },
  typescript: {
    // @todo This is a temporary solution!!
    // We are trying to bring down the build time.
    // Remember to remove this once the build time is optimized!!!
    ignoreBuildErrors: true,
  },
  turbopack: {
    resolveAlias: turbopackAliases,
    ignoreIssue: [
      // Colibrio, bundled by the WeDoBooks SDK, embeds browserify bundles whose
      // loader falls back to a dynamic `require(name)` for modules outside the
      // bundle. Never reached at runtime, but Turbopack warns on every compile.
      // TODO: Remove once the warning is fixed at the source (DDF-809).
      {
        path: /packages\/wedobooks\/dist\//,
        title: /not statically analyze-able/,
      },
    ],
    rules: {
      "*.svg": {
        loaders: [
          {
            loader: "@svgr/webpack",
            options: {
              babel: false,
            },
          },
        ],
        as: "*.js",
      },
    },
  },
  webpack: config => {
    config.resolve.alias = {
      ...config.resolve.alias,
      ...webpackAliases,
    }
    return config
  },
  images: {
    unoptimized: env.NODE_ENV !== "production",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "fbiinfo-present.dbc.dk",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "default-forsider.dbc.dk",
        pathname: "/**",
      },
      ...dynamicAllowedHostnames(),
    ],
  },
}

export default nextConfig
