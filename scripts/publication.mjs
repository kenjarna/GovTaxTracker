import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { main, publish, validate } from "../services/data/publication/publication.mjs";
export { publish, validate };

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main();
}
