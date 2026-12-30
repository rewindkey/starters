import { configure } from "@rewindkey/sdk/client";

// In a browser, calls go to the page's own address. On the server there is nothing to set.
if (typeof location !== "undefined") configure({ baseUrl: location.origin });
