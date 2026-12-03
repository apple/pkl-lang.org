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

const semverRegex = /^(\d+)\.(\d+)\.\d+$/;

/**
 * Publishes docs of a patch release under its minor version (e.g. Pkl 0.30.2 is published to
 * `/main/0.30/`, not `/main/0.30.2/`).
 *
 * See `src/redirects/index.ts`, which redirects the old patch version URLs.
 */
const register: Register = (context) => {
  context.on("componentsRegistered", ({ contentCatalog }) => {
    for (const component of contentCatalog.getComponents()) {
      const claimedSegments = new Set<string>();
      // Versions are sorted from newest to oldest; if two versions share a minor version, the newest wins.
      for (const componentVersion of component.versions) {
        const match = semverRegex.exec(componentVersion.version);
        if (!match || componentVersion.versionSegment !== undefined) continue;
        const segment = `${match[1]}.${match[2]}`;
        if (claimedSegments.has(segment)) continue;
        claimedSegments.add(segment);
        componentVersion.versionSegment = segment;
        // Show the minor version in the version selector, unless a display version was set explicitly.
        if (componentVersion.displayVersion === componentVersion.version) {
          componentVersion.displayVersion = segment;
        }
      }
    }
  });
};

module.exports = { register };
