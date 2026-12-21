import { defineConfig } from "vite";
import vinext from "vinext";
import { rewindkey } from "@rewindkey/sdk/vite";

export default defineConfig({ plugins: [vinext(), rewindkey()] });
