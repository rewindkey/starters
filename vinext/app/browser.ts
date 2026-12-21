// In the browser the typed calls and the sign-in calls go to the page's own address. On the server
// the page calls the functions in process and needs nothing configured, so this does nothing there.
import { configure } from "@rewindkey/sdk/client";

if (typeof location !== "undefined") configure({ baseUrl: location.origin });
