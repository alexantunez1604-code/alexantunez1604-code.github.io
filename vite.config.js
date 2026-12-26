import sitio from "./tools/sitio/plugin.mjs";
export default { base: "/", plugins: [sitio()], build: { target: "es2020", chunkSizeWarningLimit: 900 } };
