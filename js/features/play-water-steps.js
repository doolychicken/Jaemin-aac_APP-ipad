(function () {
  const steps = [
    { label: '컵 놓기', speech: '정수기 앞에 컵을 놓아요' },
    { label: '물 받기', speech: '컵에 물을 받아요' },
    { label: '물 마시기', speech: '컵에 담긴 물을 마셔요', image: './images/play_household/drink-water.png' }
  ];
  const prompt = '물을 마실 때 무엇부터 할까요?';
  const cup = { book: 'kitchen', piece: 'glass' };
  const purifier = { book: 'kitchen', piece: 'purifier' };

  function illustration(ctx, index) {
    const step = steps[index];
    if (step.image) return ctx.photo(step, 'ws-art ws-drink');
    const scene = ctx.element('span', 'ws-art ws-purifier' + (index ? ' ws-filling' : ''));
    scene.setAttribute('aria-hidden', 'true');
    scene.append(ctx.photo(purifier, 'ws-machine'), ctx.photo(cup, 'ws-glass'));
    if (index) scene.append(ctx.element('span', 'ws-water'));
    return scene;
  }

  window.renderPlayWaterSteps = function (ctx) {
    const { state, board, element, button } = ctx;
    const complete = state.phase === 'reward';
    const filled = complete ? steps.length : state.step;
    board.classList.add('ws-board');
    board.append(element('h2', 'ws-heading', complete ? '물 마시는 순서를 완성했어요!' : '다음에 할 일을 골라요'));

    const order = element('ol', 'ws-order');
    let target;
    steps.forEach((step, index) => {
      const slot = element('li', 'ws-slot' + (index === filled ? ' ws-current' : ''));
      slot.append(element('span', 'ws-number', String(index + 1)));
      if (index < filled) {
        const review = button('', () => ctx.say(step.speech), 'ws-card ws-review');
        review.setAttribute('aria-label', step.label);
        review.append(illustration(ctx, index), element('strong', '', step.label));
        slot.append(review);
      } else {
        slot.append(element('span', 'ws-empty', index === filled ? '여기에 놓아요' : ''));
        if (index === filled) target = slot;
      }
      order.append(slot);
    });
    board.append(order);
    if (complete) return;

    const status = element('p', 'ws-status', '사진을 골라 순서대로 붙여요');
    status.setAttribute('role', 'status');
    const choices = element('div', 'ws-choices');
    const options = filled === 0 ? [1, 0] : filled === 1 ? [1, 2] : [2];
    options.forEach(index => {
      const step = steps[index];
      const choose = () => {
        if (!choices.isConnected) return;
        if (index !== filled) {
          status.textContent = '괜찮아요. 다시 골라요.';
          return;
        }
        state.step = filled + 1;
        if (state.step === steps.length) {
          ctx.win('물 마시는 순서를 완성했어요!');
        } else {
          ctx.say(step.speech);
          ctx.draw();
        }
      };
      const card = button('', choose, 'ws-card');
      card.dataset.waterStep = String(index);
      card.append(illustration(ctx, index), element('strong', '', step.label));
      ctx.bindDrag(card, target, choose);
      choices.append(card);
    });
    board.append(choices, status);
    ctx.promptOnce(prompt);
  };
})();
