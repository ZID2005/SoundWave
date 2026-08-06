import fs from "fs";

// ── Patch Node.js fs.readlink for exFAT drive compatibility on Windows ───────
// On exFAT drives, fs.readlink on non-symlink files throws EISDIR instead of EINVAL.
// Webpack and Next.js tracer expect EINVAL / ENOENT to treat files as non-symlinks.
function patchReadlink() {
  if (fs.__exfat_patched) return;
  fs.__exfat_patched = true;

  const origReadlink = fs.readlink;
  fs.readlink = function (path, options, callback) {
    if (typeof options === "function") {
      callback = options;
      options = undefined;
    }
    origReadlink.call(fs, path, options, (err, linkString) => {
      if (err && (err.code === "EISDIR" || err.code === "UNKNOWN")) {
        const customErr = new Error(`EINVAL: invalid argument, readlink '${path}'`);
        customErr.code = "EINVAL";
        return callback(customErr, undefined);
      }
      callback(err, linkString);
    });
  };

  const origReadlinkSync = fs.readlinkSync;
  fs.readlinkSync = function (path, options) {
    try {
      return origReadlinkSync.call(fs, path, options);
    } catch (err) {
      if (err && (err.code === "EISDIR" || err.code === "UNKNOWN")) {
        const customErr = new Error(`EINVAL: invalid argument, readlink '${path}'`);
        customErr.code = "EINVAL";
        throw customErr;
      }
      throw err;
    }
  };

  if (fs.promises && fs.promises.readlink) {
    const origPromisesReadlink = fs.promises.readlink;
    fs.promises.readlink = async function (path, options) {
      try {
        return await origPromisesReadlink.call(fs.promises, path, options);
      } catch (err) {
        if (err && (err.code === "EISDIR" || err.code === "UNKNOWN")) {
          const customErr = new Error(`EINVAL: invalid argument, readlink '${path}'`);
          customErr.code = "EINVAL";
          throw customErr;
        }
        throw err;
      }
    };
  }
}

patchReadlink();

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["ogl", "@react-pdf/renderer"],
  poweredByHeader: false,
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  outputFileTracing: false,
  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "framer-motion",
      "react-icons",
      "@tsparticles/react",
      "@paper-design/shaders-react",
      "three",
      "gsap"
    ],
    serverComponentsExternalPackages: [],
  },
  webpack: (config, { isServer }) => {
    config.resolve.symlinks = false;
    config.cache = false;
    if (isServer) {
      config.resolve.alias["@react-pdf/renderer"] = false;
    }
    return config;
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
