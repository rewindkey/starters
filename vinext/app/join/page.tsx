import { context } from "@rewindkey/sdk/page";
import { Join } from "./Join";

export default function JoinPage() {
  return <Join signedIn={context().me !== undefined} />;
}
