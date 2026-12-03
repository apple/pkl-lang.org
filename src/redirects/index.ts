/**
 * Copyright © 2026 Apple Inc. and the Pkl project authors. All rights reserved.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import { Register } from "@antora/antora";

const semverRegex = /^(\d+)\.(\d+)\.(\d+)$/;

/**
 * Add a script to the 404 page that redirects versioned components to their minor version, or to "latest" or "current"
 * if relevant.
 *
 * Assuming 0.33.1 is the current version:
 *
 * - `/main/0.30.1/language-reference/index.html` redirects to `/main/0.30/language-reference/index.html`
 * - `/main/0.33.1/index.html` and `/main/0.33/index.html` redirect to `/main/current/index.html`
 *
 * We need to inject our own logic here because Antora's redirect rules don't support deploying via GitHub Pages.
 */
const register: Register = (context) => {
  context.on("beforePublish", ({ contentCatalog, siteCatalog }) => {
    // "<component>/<redirected version segment>" -> published version segment
    const redirects: Record<string, string> = {};

    for (const component of contentCatalog.getComponents()) {
      const publishedSegments = new Set(
        component.versions.map((it) => it.activeVersionSegment),
      );
      for (const componentVersion of component.versions) {
        const version = componentVersion.version;
        if (!version) continue;

        const redirectedSegments = new Set<string>();
        const semver = semverRegex.exec(version);
        if (semver) {
          for (let patch = 0; patch <= Number(semver[3]); patch++) {
            redirectedSegments.add(`${semver[1]}.${semver[2]}.${patch}`);
          }
          redirectedSegments.add(`${semver[1]}.${semver[2]}`);
        } else {
          redirectedSegments.add(version);
        }
        for (const segment of redirectedSegments) {
          if (!publishedSegments.has(segment)) {
            redirects[`${component.name}/${segment}`] =
              componentVersion.activeVersionSegment;
          }
        }
      }
    }

    const notFoundPage = siteCatalog
      .getFiles()
      .find((it) => it.out?.path === "404.html");
    if (!notFoundPage) {
      context
        .getLogger("redirects")
        .error("No 404.html page found; cannot inject version redirects.");
      return context.stop(1);
    }
    // Escape `<` so that the JSON cannot terminate the script element.
    const redirectsJson = JSON.stringify(redirects).replace(/</g, "\\u003c");
    const script = `<script>
  // Maps "<component>/<version segment>" to the version segment that the docs are published under.
  const redirects = ${redirectsJson};
  const parts = location.pathname.split("/");
  for (let i = 1; i < parts.length; i++) {
    const target = redirects[parts[i - 1] + "/" + parts[i]];
    if (target !== undefined) {
      parts[i] = target;
      location.replace(parts.join("/") + location.search + location.hash);
      break;
    }
  }
</script>
`;
    notFoundPage.contents = Buffer.from(
      notFoundPage.contents
        .toString()
        .replace("</head>", () => `${script}</head>`),
    );
  });
};

module.exports = { register };
