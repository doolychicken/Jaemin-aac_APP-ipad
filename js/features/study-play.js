(() => {
  const counts = ["한 대", "두 대", "세 대", "네 대", "다섯 대"];
  const targets = ["한 대를 주차해요", "두 대를 주차해요", "세 대를 주차해요", "네 대를 주차해요", "다섯 대를 주차해요"];
  const parkingComplete = ["한 대 주차했어요", "두 대 주차했어요", "세 대 주차했어요", "네 대 주차했어요", "다섯 대 주차했어요"];
  const weekdays = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
  const seoulDate = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "numeric", day: "numeric"
  });

  function makeCalendar() {
    const parts = Object.fromEntries(seoulDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
    const year = Number(parts.year);
    const month = Number(parts.month);
    const day = Number(parts.day);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    const firstDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
    return {
      year, month, day, firstDay, days,
      sentence: `오늘은 ${year}년 ${month}월 ${day}일 ${weekdays[weekday]}입니다.`,
      cards: [
        { label: "연도", answer: `${year}년`, other: `${year - 1}년` },
        { label: "월", answer: `${month}월`, other: `${month % 12 + 1}월` },
        { label: "일", answer: `${day}일`, other: `${day % days + 1}일` },
        { label: "요일", answer: weekdays[weekday], other: weekdays[(weekday + 1) % 7] }
      ]
    };
  }

  function element(tag, className, label) {
    const node = document.createElement(tag);
    node.className = className;
    if (label) node.textContent = label;
    return node;
  }

  function picture(src, alt = "") {
    const img = element("img", "");
    img.src = src;
    img.alt = alt;
    img.draggable = false;
    return img;
  }

  function button(className, label, action, focusKey) {
    const node = element("button", className, label);
    node.type = "button";
    node.dataset.studyFocus = focusKey;
    node.addEventListener("click", action);
    return node;
  }

  function enableDrop(piece, getTargets, drop) {
    let start;
    let moved;
    let suppressClick = false;
    piece.addEventListener("click", (event) => {
      if (!suppressClick || event.detail === 0) return;
      event.stopImmediatePropagation();
    }, true);
    piece.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0) return;
      start = event;
      moved = false;
      suppressClick = false;
      piece.setPointerCapture(event.pointerId);
    });
    piece.addEventListener("pointermove", (event) => {
      if (start?.pointerId !== event.pointerId) return;
      const dx = event.clientX - start.clientX;
      const dy = event.clientY - start.clientY;
      if (!moved && Math.hypot(dx, dy) < 8) return;
      moved = true;
      piece.classList.add("study-play__dragging");
      piece.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    function resetPointer(event) {
      if (start?.pointerId !== event.pointerId) return;
      start = null;
      piece.classList.remove("study-play__dragging");
      piece.style.transform = "";
      if (!moved || event.type !== "pointerup") return;
      suppressClick = true;
      const target = getTargets().find((slot) => {
        const bounds = slot.getBoundingClientRect();
        return event.clientX >= bounds.left && event.clientX <= bounds.right
          && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      });
      if (target) drop(target);
    }
    piece.addEventListener("pointerup", resetPointer);
    piece.addEventListener("pointercancel", resetPointer);
    piece.addEventListener("lostpointercapture", resetPointer);
  }

  window.createStudyPlayFeature = ({ gridEl, heroEl, helperEl, speak }) => {
    let screen;
    let personIndex;
    let badgeStep;
    let parkingLimit;
    let parkingNumber;
    let parked;
    let calendar;
    let calendarStep;
    let feedback;

    function finishBadgeChoice(letter, person) {
      if (letter !== person.name[badgeStep]) {
        feedback.textContent = `‘${person.name[badgeStep]}’ 글자를 찾아봐요`;
        speak(person.name[badgeStep]);
        return;
      }
      badgeStep += 1;
      speak(badgeStep === person.name.length ? person.speech : letter);
      draw();
    }

    function park(index) {
      if (parked.has(index) || parked.size >= parkingNumber) return;
      parked.add(index);
      speak(parked.size === parkingNumber ? parkingComplete[parkingNumber - 1] : counts[parked.size - 1]);
      draw();
    }

    function drawBadge(board, picker, status, pieces) {
      const person = screen.people[personIndex];
      const complete = badgeStep === person.name.length;
      screen.people.forEach((profile, index) => {
        const tab = button("study-play__tab", profile.label, () => {
          if (personIndex === index) return;
          personIndex = index;
          badgeStep = 0;
          speak(profile.speech);
          draw();
        }, `person-${index}`);
        tab.setAttribute("aria-pressed", String(index === personIndex));
        picker.append(tab);
      });

      const nameCard = element("div", "study-play__badge");
      nameCard.append(picture(person.image, person.label));
      const model = button("study-play__model", person.name, () => speak(person.speech), "model");
      model.setAttribute("aria-label", `${person.name} 이름 듣기`);
      nameCard.append(model);
      board.append(nameCard);

      const slots = element("div", "study-play__letters");
      let currentSlot;
      Array.from(person.name).forEach((letter, index) => {
        const slot = element("span", "study-play__letter");
        if (index < badgeStep) {
          slot.classList.add("study-play__placed");
          slot.textContent = letter;
        } else if (index === badgeStep) {
          slot.classList.add("study-play__next");
          slot.textContent = letter;
          currentSlot = slot;
        }
        slots.append(slot);
      });
      board.append(slots);

      if (complete) {
        status.textContent = "이름표를 완성했어요!";
        pieces.append(button("study-play__action", "다시 하기", () => {
          badgeStep = 0;
          draw();
        }, "again"));
        return;
      }

      status.textContent = "같은 글자를 놓아요";
      const letter = person.name[badgeStep];
      const choices = [letter, person.distractors[badgeStep]];
      if ((personIndex + badgeStep) % 2 === 0) choices.reverse();
      choices.forEach((choice, index) => {
        const select = () => finishBadgeChoice(choice, person);
        const piece = button("study-play__piece study-play__syllable", choice, select, `letter-${index}`);
        enableDrop(piece, () => [currentSlot], select);
        pieces.append(piece);
      });
    }

    function drawParking(board, picker, status, pieces) {
      const complete = parked.size === parkingNumber;
      [3, 5].forEach((limit) => {
        const tab = button("study-play__tab", `1~${limit}`, () => {
          if (parkingLimit === limit) return;
          parkingLimit = limit;
          parkingNumber = 1;
          parked.clear();
          draw();
        }, `limit-${limit}`);
        tab.setAttribute("aria-pressed", String(parkingLimit === limit));
        picker.append(tab);
      });
      const number = button("study-play__number", String(parkingNumber),
        () => speak(targets[parkingNumber - 1]), "model");
      number.setAttribute("aria-label", targets[parkingNumber - 1]);
      board.append(number);

      const garage = element("div", "study-play__garage");
      garage.style.setProperty("--study-bays", Math.max(3, parkingNumber));
      const empty = [];
      for (let index = 0; index < parkingNumber; index += 1) {
        const bay = element("div", "study-play__bay");
        bay.dataset.bay = String(index);
        if (parked.has(index)) {
          bay.classList.add("study-play__parked");
          bay.append(picture(screen.image, "주차한 자동차"));
        } else {
          bay.textContent = "P";
          bay.setAttribute("aria-hidden", "true");
          empty.push(bay);
        }
        garage.append(bay);
      }
      board.append(garage);

      status.textContent = complete ? parkingComplete[parkingNumber - 1] : `${parked.size} / ${parkingNumber}대 주차했어요`;
      if (complete) {
        const last = parkingNumber === parkingLimit;
        pieces.append(button("study-play__action", last ? "다시 하기" : "다음 숫자", () => {
          parkingNumber = last ? 1 : parkingNumber + 1;
          parked.clear();
          speak(targets[parkingNumber - 1]);
          draw();
        }, "again"));
        return;
      }

      const car = button("study-play__piece study-play__car", "", () => park(Number(empty[0].dataset.bay)), "car");
      car.setAttribute("aria-label", "자동차 한 대 주차하기");
      car.append(picture(screen.image));
      enableDrop(car, () => empty, (bay) => park(Number(bay.dataset.bay)));
      pieces.append(car);
    }

    function drawCalendar(board, picker, status, pieces) {
      const today = calendar;
      const card = today.cards[calendarStep];
      today.cards.forEach(({ label, answer }, index) => {
        const filled = index < calendarStep;
        const marker = element("div", "study-play__date-marker");
        marker.classList.toggle("is-filled", filled);
        marker.classList.toggle("is-current", index === calendarStep);
        marker.append(element("span", "", label), element("strong", "", filled ? answer : "—"));
        picker.append(marker);
      });

      if (!card) {
        const heading = element("h2", "study-play__month-heading", `${today.year}년 ${today.month}월`);
        const month = element("div", "study-play__month");
        month.setAttribute("role", "group");
        month.setAttribute("aria-label", heading.textContent + " 달력");
        weekdays.forEach((weekday) => month.append(element("span", "study-play__weekday", weekday[0])));
        for (let i = 0; i < today.firstDay; i += 1) month.append(element("span", ""));
        for (let date = 1; date <= today.days; date += 1) {
          const cell = element("span", "study-play__day", String(date));
          if (date === today.day) cell.setAttribute("aria-current", "date");
          month.append(cell);
        }
        board.append(heading, month);
        status.textContent = "오늘 날짜를 완성했어요!";
        pieces.append(
          button("study-play__action", "오늘 날짜 듣기", () => speak(today.sentence), "listen"),
          button("study-play__tab", "다시 하기", () => {
            calendar = makeCalendar();
            calendarStep = 0;
            draw();
          }, "again")
        );
        return;
      }

      board.append(element("p", "study-play__date-heading", `오늘의 ${card.label}`));
      const target = button("study-play__model study-play__date-target", card.answer, () => speak(card.answer), "model");
      target.setAttribute("aria-label", `${card.answer} 듣기`);
      board.append(target);
      status.textContent = "같은 카드를 놓아요";
      const choices = [card.answer, card.other];
      if ((today.day + calendarStep) % 2) choices.reverse();
      choices.forEach((value, index) => {
        const choose = () => {
          if (value !== card.answer) {
            feedback.textContent = "같은 카드를 찾아봐요";
            speak(card.answer);
            return;
          }
          calendarStep += 1;
          speak(calendarStep === today.cards.length ? today.sentence : card.answer);
          draw();
        };
        const piece = button("study-play__piece study-play__date-piece", value, choose, `date-${index}`);
        enableDrop(piece, () => [target], choose);
        pieces.append(piece);
      });
    }

    function draw() {
      const focused = gridEl.contains(document.activeElement) && document.activeElement.matches(":focus-visible")
        ? document.activeElement.dataset.studyFocus : "";
      const activity = element("section", `study-play study-play--${screen.activity}`);
      const picker = element("div", "study-play__picker");
      const board = element("div", "study-play__board");
      const tray = element("div", "study-play__tray");
      const pieces = element("div", "study-play__pieces");
      feedback = element("p", "study-play__status");
      feedback.setAttribute("role", "status");
      if (screen.activity === "badge") drawBadge(board, picker, feedback, pieces);
      else if (screen.activity === "calendar") drawCalendar(board, picker, feedback, pieces);
      else drawParking(board, picker, feedback, pieces);
      tray.append(feedback, pieces);
      activity.append(picker, board, tray);
      gridEl.replaceChildren(activity);
      if (focused) {
        const nextFocus = activity.querySelector(`[data-study-focus="${focused}"]`) || pieces.querySelector("button");
        nextFocus?.focus({ preventScroll: true });
      }
    }

    return {
      render(nextScreen) {
        if (!screen) {
          personIndex = 0;
          badgeStep = 0;
          parkingLimit = 3;
          parkingNumber = 1;
          parked = new Set();
          if (nextScreen.activity === "calendar") {
            calendar = makeCalendar();
            calendarStep = 0;
          }
        }
        screen = nextScreen;
        heroEl.style.display = "none";
        helperEl.style.display = "none";
        gridEl.style.display = "";
        gridEl.className = "grid grid--study-play";
        draw();
      },
      clear() {
        screen = null;
        feedback = null;
      }
    };
  };
})();
