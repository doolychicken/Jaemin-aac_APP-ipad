/* Photo sorting activities for App Study and Play School. */
(function () {
  const binPhoto = { image: "./images/recycling-bin.webp" };

  function createRecyclingGameFeature(deps) {
    const { appMainEl, spotlightViewEl, spotlightBtnEl, heroEl, gridEl, helperEl, playPuzzleSound, speak, render } = deps;
    const games = new Map();
    const tasks = window.createTaskScope();
    const svgNS = "http://www.w3.org/2000/svg";
    let dragCleanup = null;

    function shuffle(items) {
      const copy = items.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    }

    function element(tag, className, label) {
      const node = document.createElement(tag);
      node.className = className;
      if (label !== undefined) node.textContent = label;
      return node;
    }

    function visual(item, className) {
      if (item.crop) {
        const [, , width, height] = item.crop;
        const svg = document.createElementNS(svgNS, "svg");
        svg.setAttribute("class", className);
        svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
        svg.setAttribute("aria-hidden", "true");
        const crop = document.createElementNS(svgNS, "svg");
        crop.setAttribute("viewBox", item.crop.join(" "));
        crop.setAttribute("width", width);
        crop.setAttribute("height", height);
        crop.setAttribute("overflow", "hidden");
        const img = document.createElementNS(svgNS, "image");
        img.setAttribute("href", item.image);
        img.setAttribute("width", item.sheet[0]);
        img.setAttribute("height", item.sheet[1]);
        crop.append(img);
        svg.append(crop);
        return svg;
      }
      if (!item.image) return element("span", className, item.icon);
      const img = element("img", className);
      img.src = item.image;
      img.alt = "";
      img.draggable = false;
      return img;
    }

    function attachDrag(source, drop, disabled) {
      let suppressClick = false;
      source.addEventListener("click", event => {
        if (suppressClick && event.detail !== 0) event.stopImmediatePropagation();
      }, true);
      source.addEventListener("pointerdown", event => {
        if (!event.isPrimary || event.button !== 0 || disabled() || dragCleanup) return;
        suppressClick = false;
        const rect = source.getBoundingClientRect();
        let ghost, over;
        const hit = (x, y) => document.elementFromPoint(x, y)?.closest(".recycling-bin");
        function move(e) {
          if (e.pointerId !== event.pointerId) return;
          const dx = e.clientX - event.clientX, dy = e.clientY - event.clientY;
          if (!ghost && Math.hypot(dx, dy) < 8) return;
          if (!ghost) {
            ghost = source.cloneNode(true);
            ghost.classList.add("recycling-object--ghost");
            ghost.setAttribute("aria-hidden", "true");
            ghost.tabIndex = -1;
            Object.assign(ghost.style, { width: `${rect.width}px`, height: `${rect.height}px` });
            document.body.append(ghost);
            source.classList.add("is-dragging");
          }
          ghost.style.left = `${rect.left + dx}px`;
          ghost.style.top = `${rect.top + dy}px`;
          over?.classList.remove("is-over");
          over = hit(e.clientX, e.clientY);
          over?.classList.add("is-over");
        }
        function cleanup() {
          source.removeEventListener("pointermove", move);
          source.removeEventListener("pointerup", end);
          source.removeEventListener("pointercancel", end);
          source.removeEventListener("lostpointercapture", end);
          source.classList.remove("is-dragging");
          over?.classList.remove("is-over");
          ghost?.remove();
          dragCleanup = null;
          if (source.hasPointerCapture(event.pointerId)) source.releasePointerCapture(event.pointerId);
        }
        function end(e) {
          if (e.pointerId !== event.pointerId) return;
          const destination = ghost && e.type === "pointerup" ? hit(e.clientX, e.clientY) : null;
          suppressClick = !!ghost;
          cleanup();
          if (destination) drop(destination);
        }
        dragCleanup = cleanup;
        source.addEventListener("pointermove", move);
        source.addEventListener("pointerup", end);
        source.addEventListener("pointercancel", end);
        source.addEventListener("lostpointercapture", end);
        source.setPointerCapture(event.pointerId);
      });
    }

    function renderGame(screen) {
      dragCleanup?.();
      const config = screen.recycling;
      const { bins } = config;
      const key = screen.key || "studyRecyclingGame";
      if (!games.has(key)) {
        games.set(key, { round: 0, sequence: shuffle(config.items), selected: false, locked: false });
      }
      const state = games.get(key);
      const currentItem = state.sequence[state.round];

      appMainEl.classList.remove("app--spotlight");
      spotlightViewEl.style.display = "none";
      spotlightBtnEl.onclick = null;
      heroEl.style.display = "none";
      helperEl.style.display = config.materials ? "none" : "";
      helperEl.textContent = currentItem
        ? `${currentItem.label}을 맞는 분리수거통에 넣어보세요.`
        : "분리수거를 모두 완료했어요.";
      gridEl.style.display = "";
      gridEl.replaceChildren();
      gridEl.className = "recycling-game";
      gridEl.classList.toggle("recycling-game--materials", !!config.materials);
      gridEl.classList.toggle("recycling-game--complete", !currentItem);

      if (!currentItem) {
        const done = element("div", "recycling-complete");
        const mark = element("div", "recycling-complete-mark", "✓");
        mark.setAttribute("aria-hidden", "true");
        const again = element("button", "btn main recycling-again", "처음부터 다시");
        again.type = "button";
        again.addEventListener("click", () => {
          speak("처음부터 다시");
          tasks.clear();
          games.delete(key);
          render();
        });
        done.append(mark, element("h2", "recycling-complete-title", "분리수거 완료"),
          element("div", "recycling-complete-score", `${state.round}개를 맞췄어요`), again);
        gridEl.append(done);
        return;
      }

      const total = state.sequence.length;
      const progress = element("p", "recycling-status", config.materials ? `${state.round + 1} / ${total}` : `미션 ${state.round + 1}/${total}`);
      progress.setAttribute("aria-label", `전체 ${state.sequence.length}개 중 ${state.round + 1}번째`);
      const object = element("button", "recycling-object");
      object.classList.toggle("recycling-object--material", !!config.materials);
      object.type = "button";
      object.setAttribute("aria-label", currentItem.label);
      object.dataset.kind = currentItem.kind;
      const picture = visual(currentItem, currentItem.image ? "recycling-object-image" : "recycling-object-icon");
      object.append(picture, element("span", "recycling-object-label", currentItem.label));
      const objectWrap = element("div", "recycling-object-wrap");
      objectWrap.append(object);
      const hint = element("p", "recycling-hint", "물건을 맞는 통에 넣어요");
      hint.setAttribute("role", "status");
      const binsWrap = element("div", "recycling-bins");
      const updateSelection = () => object.setAttribute("aria-pressed", String(state.selected));

      function checkBin(target) {
        if (state.locked || !binsWrap.contains(target)) return;
        const bin = bins.find(candidate => candidate.kind === target.dataset.kind);
        if (!bin) return;
        if (bin.kind !== currentItem.kind) {
          if (config.materials) {
            hint.textContent = "다른 통에 넣어봐요";
            speak(hint.textContent);
          } else {
            playPuzzleSound("fail");
            speak(`${bin.label} 아니야`);
          }
          return;
        }
        state.locked = true;
        object.disabled = true;
        target.classList.add("is-correct");
        if (config.materials) {
          hint.textContent = bin.speech;
          object.classList.add("is-sorted");
          target.querySelector(".recycling-bin-body").append(visual(currentItem, "recycling-drop-photo"));
          speak(bin.speech);
        } else {
          playPuzzleSound("success");
          speak(`정답, ${bin.label}`);
        }
        tasks.setTimeout(() => {
          state.round += 1;
          state.selected = state.locked = false;
          render();
        }, config.materials ? 900 : 650);
      }

      attachDrag(object, checkBin, () => state.locked);
      object.addEventListener("click", () => {
        if (state.locked) return;
        speak(currentItem.speech || currentItem.label);
        if (config.materials) {
          state.selected = !state.selected;
          updateSelection();
          hint.textContent = state.selected ? "물건을 넣을 통을 눌러요" : "물건을 맞는 통에 넣어요";
        }
      });
      if (config.materials) updateSelection();

      for (const bin of bins) {
        const btn = element("button", `recycling-bin recycling-bin--${bin.kind}`);
        btn.type = "button";
        btn.dataset.kind = bin.kind;
        btn.setAttribute("aria-label", config.materials ? `${bin.label} 통` : bin.label);
        const label = element("span", "recycling-bin-label", bin.label);
        if (config.materials) {
          const body = element("span", "recycling-bin-body");
          const sticker = element("span", "recycling-bin-sticker");
          sticker.append(visual(bin, "recycling-bin-image"), label);
          body.append(visual(binPhoto, "recycling-bin-photo"), sticker);
          btn.append(body);
        } else {
          btn.append(element("span", "recycling-bin-lid"),
            visual(bin, bin.image ? "recycling-bin-image" : "recycling-bin-icon"), label);
        }
        btn.addEventListener("click", () => {
          if (!config.materials || state.selected) checkBin(btn);
        });
        binsWrap.append(btn);
      }
      gridEl.append(progress, objectWrap);
      if (config.materials) gridEl.append(hint);
      gridEl.append(binsWrap);
      if (config.materials && state.locked) {
        object.disabled = true;
        object.classList.add("is-sorted");
        const target = binsWrap.querySelector(`[data-kind="${currentItem.kind}"]`);
        target.classList.add("is-correct");
        hint.textContent = bins.find(bin => bin.kind === currentItem.kind).speech;
      }
    }

    function clear() {
      dragCleanup?.();
      tasks.clear();
      games.clear();
    }

    return { render: renderGame, clear };
  }

  window.createRecyclingGameFeature = createRecyclingGameFeature;
})();
