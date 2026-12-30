import { rewindkey } from "@rewindkey/sdk/vite";
import vinext from "vinext";
import { defineConfig } from "vite";

export default defineConfig({ plugins: [vinext(), rewindkey({ framework: "react" })] });
