// ===----------------------------------------------------------------------===//
// Copyright © 2024 Apple Inc. and the Pkl project authors. All rights reserved.
//
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//
//	https://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
// ===----------------------------------------------------------------------===//
(function() {
  window.addEventListener("load", () => {
    const navbar = document.getElementsByClassName("navbar")[0];
    const handleScroll = () => {
      let className = navbar.className;
      if (window.scrollY === 0 && className === "navbar") {
        navbar.setAttribute("class", "navbar navbar-top")
      } else if (window.scrollY > 0 && className === "navbar navbar-top") {
        navbar.setAttribute("class", "navbar");
      }
    }
    window.addEventListener("scroll", handleScroll);
    handleScroll()
  });
})();
