/**
 * Copyright © 2024-2026 Apple Inc. and the Pkl project authors. All rights reserved.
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
// Bare minimum typings needed for our bespoke feed extension.
import * as Vinyl from "vinyl";

export type NavigationBuiltEvent = {
  contentCatalog: ContentCatalog;
  playbook: Playbook;
  uiCatalog: UiCatalog;
  navigationCatalog: {};
  siteCatalog: SiteCatalog;
};

export type BeforePublishEvent = {
  contentCatalog: ContentCatalog;
  playbook: Playbook;
  uiCatalog: UiCatalog;
  siteCatalog: SiteCatalog;
  siteAsciiDocConfig: object;
};

/** Variables available right after components (but not yet their files) have been registered. */
export type ComponentsRegisteredEvent = {
  playbook: Playbook;
  siteAsciiDocConfig: object;
  siteCatalog: SiteCatalog;
  contentCatalog: ContentCatalog;
};

export type Register = (context: Context) => any;

interface SiteCatalog {
  addFile(file: { contents: Buffer; out: { path: string } }): void;

  addFiles(files: { contents: Buffer; out: { path: string } }[]): void;

  /** Removes the first file with the same `out.path`; returns whether a file was removed. */
  removeFile(file: { out?: { path: string } }): boolean;

  getFiles(): { contents: Buffer; out?: { path: string } }[];
}

interface ContentCatalog {
  getComponent(id: string): Component;

  getComponentVersion(id: string, version: string): Component;

  getComponents(): Component[];

  getComponentsSortedBy(property: string): Component[];

  getFiles(): File[];

  getPages(filter?: (file: File) => unknown): File[];

  getSiteStartPage(): File | undefined;

  addFile(file: any): void;

  /**
   * Attempts to resolve a string contextual page ID spec to a file in the catalog.
   *
   * Parses the specified contextual page ID spec into a page ID object, then attempts to look up a
   * file with this page ID in the catalog. If a component is specified, but not a version, the
   * latest version of the component stored in the catalog is used. If a page cannot be resolved,
   * the search is attempted again for an "alias". If neither a page nor alias can be resolved, the
   * function returns undefined. If the spec does not match the page ID syntax, this function throws
   * an error.
   *
   * @param id - The contextual page ID spec (e.g., version@component:module:topic/page.adoc).
   * @param ctx - The context to use to qualify the contextual page ID.
   *
   * @returns {File} The virtual file to which the contextual page ID spec refers, or undefined if the
   * file cannot be resolved.
   */
  resolvePage(id: string, ctx: object = {}): File | undefined;
}

interface ContentCatalogModel {}

interface File extends Vinyl {
  asciidoc?: Asciidoc;
  /** Identifies the origin of the file within the content catalog. */
  src: FileSrc;
  /** Where the file is published, relative to the site root. Absent if the file is not published. */
  out?: {
    dirname: string;
    basename: string;
    path: string;
    moduleRootPath: string;
    rootPath: string;
  };
  /** The user-facing URL of the file. Absent if the file is not referenceable. */
  pub?: { url: string; moduleRootPath: string; rootPath: string };
}

interface FileSrc {
  component: string;
  version: string;
  module: string;
  family: string;
  relative: string;
}

// noinspection SpellCheckingInspection
interface Asciidoc {
  attributes: Record<string, string>;
  doctitle?: string;
  navtitle?: string;
  xreftext?: string;
}

interface ComponentVersion {
  displayVersion: string;
  title: string;
  /** The version as declared by the component; an empty string if the component is unversioned. */
  version: string;
  name: string;
  prerelease?: boolean | string;
  /**
   * The version segment used in published URLs, which differs from `version` when the
   * `urls.latest_version_segment`, `urls.latest_prerelease_version_segment`, or `versionSegment`
   * options are in effect.
   */
  activeVersionSegment: string;
  /** Overrides the version segment in published URLs; must be set before files are added to the catalog. */
  versionSegment?: string;
  url: string;
}

interface Component {
  name: string;
  /** The latest non-prerelease version, or the latest version if all versions are prereleases. */
  latest: ComponentVersion;
  /** The latest prerelease version, if newer than {@link latest}. */
  latestPrerelease?: ComponentVersion;
  /** All versions, sorted from newest to oldest. */
  versions: ComponentVersion[];
  title: string;
  url: string;
}

interface Logger {
  info(msg: string): void;

  warn(msg: string): void;

  error(msg: string): void;
}

interface Context {
  getLogger(id: string): Logger;

  /** Halts site generation by throwing a stop signal. Sets the process exit code if `code` is given. */
  stop(code?: number): never;

  on(
    event: "navigationBuilt",
    handler: (event: NavigationBuiltEvent) => any,
  ): void;

  on(
    event: "componentsRegistered",
    handler: (event: ComponentsRegisteredEvent) => any,
  ): void;

  on(event: "beforePublish", handler: (event: BeforePublishEvent) => any): void;
}

interface Playbook {
  site: { title?: string; url?: string; startPage?: string };
  antora: { generator: string };
  asciidoc: { attributes: Record<string, string>; extensions: string[] };
  output: { dir: string; clean: boolean };
}

interface UiCatalog {}
