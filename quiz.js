const optionOrders = new Map();
const readTexts = new Set();

function shuffle(values) {
  const items = [...values];
  for (let index = items.length - 1; index > 0; index--) {
    const next = Math.floor(Math.random() * (index + 1));
    [items[index], items[next]] = [items[next], items[index]];
  }
  return items;
}

function answerKey(value) {
  return String(value).normalize('NFKC').toLowerCase().trim()
    .replace(/[‐‑‒–—-]/g, ' ')
    .replace(/\b([ap])\.\s*m\.?\b/g, '$1m')
    .replace(/\bkilomet(?:re|er)s?\b/g, 'km')
    .replace(/\blit(?:re|er)s?\b/g, 'l')
    .replace(/\bgrams?\b/g, 'g')
    .replace(/\bgigabytes?\b/g, 'gb')
    .replace(/\bhk\s*\$\s*/g, 'hk$')
    .replace(/(\d)\s*(km|l|g|gb)\b/g, '$1 $2')
    .replace(/(\d)\s*,\s*(?=\d)/g, '$1')
    .replace(/(\d)\s*:\s*(?=\d)/g, '$1:')
    .replace(/\s+/g, ' ')
    .replace(/[.,?!]+$/, '')
    .replace(/^(\d+(?:\.\d+)?)\s+(km|l|g|gb)$/, (_, number, unit) => Number(number) + ' ' + unit)
    .replace(/^([a-z])\s*((?:\d\s*){4})$/, (_, letter, digits) => letter + digits.replaceAll(' ', ''));
}

function isAnswerCorrect(question, answer) {
  return question.options
    ? answer === String(question.answer)
    : question.answer.some(expected => answerKey(answer) === answerKey(expected));
}

function renderQuiz(lesson) {
  const previous = quizRecords[lesson.id]?.answers ?? [];
  let orders = optionOrders.get(lesson.id);
  if (!orders) {
    orders = lesson.questions.map(question => question.options && shuffle(question.options.map((_, index) => index)));
    optionOrders.set(lesson.id, orders);
  }
  return `<form id="quiz" autocomplete="off">${lesson.questions.map((question, index) => {
    const name = 'q' + index;
    const value = previous[index] ?? '';
    const heart = '<span class="answer-heart" data-answer-heart aria-hidden="true" hidden>♥</span>';
    const input = question.options ? orders[index].map(optionIndex =>
      `<label class="option"><input type="radio" name="${name}" value="${optionIndex}" ${value === String(optionIndex) ? 'checked' : ''} required><span>${escapeHTML(question.options[optionIndex])}</span>${heart}</label>`
    ).join('') : `<label class="sr-only" for="${name}">Answer ${index + 1}</label><div class="short-answer-row"><input class="short-answer" id="${name}" name="${name}" value="${escapeHTML(value)}" required>${heart}</div>`;
    return `<fieldset class="question"><legend><span class="question-number">${index + 1}</span> ${escapeHTML(question.prompt)}</legend>${input}<p class="question-feedback"></p></fieldset>`;
  }).join('')}<button class="action" type="submit">Check answers</button></form>`;
}

function renderPrediction(lesson) {
  const idea = practiceIdeas[lesson.id];
  if (!idea?.prediction) return '';
  const [title] = lesson.passage;
  return `<section id="prediction" class="source" ${readTexts.has(lesson.id) || quizRecords[lesson.id]?.checks ? 'hidden' : ''}>
    <img class="passage-art" src="art-${lesson.art}.webp" alt="${escapeHTML(idea.picture)}" width="344" height="344">
    <h5>Before you read</h5><p><strong>${escapeHTML(title)}</strong></p>
    <p>${escapeHTML(idea.prediction)}</p>
    <div class="controls" role="group" aria-label="Your guess">${idea.guesses.map(guess =>
      `<button type="button" class="secondary" data-guess aria-pressed="false">${escapeHTML(guess)}</button>`
    ).join('')}</div>
    <button type="button" class="action" id="read-story">Read the text</button>
  </section>`;
}

function renderListening(lesson) {
  return `<p>Read the questions. Press play and write what you hear.</p>
    <div class="listen-player"><span aria-hidden="true">♫</span><audio id="practice-audio" controls preload="none" src="${escapeHTML(lesson.audio)}" aria-label="${escapeHTML(lesson.task)}"></audio></div>
    <button class="secondary" id="show-transcript" type="button" aria-controls="transcript-text" aria-expanded="false" disabled>Show transcript</button>
    <p class="quiet" id="transcript-help">Check your answers once or play the recording twice to open the transcript.</p>
    <div class="transcript" id="transcript-text" hidden></div>`;
}

function renderQuizFollowUp(lesson) {
  const idea = practiceIdeas[lesson.id];
  const texts = openResponses[lesson.id] ?? {};
  const coreInputs = idea?.responseCount ? `<fieldset class="own-lines"><legend>${escapeHTML(idea.prompt)}</legend>
    ${Array.from({length:idea.responseCount}, (_,index) => `<label>${index + 1}.
      <input class="short-answer" data-core-answer maxlength="500" value="${escapeHTML(texts.core?.split('\n')[index] ?? '')}">
    </label>`).join('')}
  </fieldset>` : idea?.prompt ? `<label for="core-answer">${escapeHTML(idea.prompt)}</label>
    <textarea id="core-answer" data-core-answer maxlength="2400" placeholder="Write here…">${escapeHTML(texts.core ?? '')}</textarea>` : '';
  return `
    ${idea?.prompt ? `<section class="source" aria-labelledby="own-answer">
      <h5 id="own-answer">Your own answer</h5>
      ${coreInputs}
      <details class="model"><summary>Try more</summary>
        <label for="extra-answer">${escapeHTML(idea.extra)}</label>
        <textarea id="extra-answer" maxlength="2400">${escapeHTML(texts.extra ?? '')}</textarea>
      </details>
      <button type="button" class="secondary" id="save-own-answer">Save your answer</button>
      ${lesson.id === 'rewriting-forums' ? `<div class="controls"><button type="button" class="secondary" id="download-own-answer">Download your writing</button>${schoolAssignmentLink()}</div>` : ''}
      <p class="recording-message" id="own-status" role="status"></p>
    </section>` : ''}
    ${idea?.conversion ? `<section class="source" id="conversion-extra" hidden><h5>Try more: change the unit</h5>
        <p>${escapeHTML(idea.conversion)}</p><p>This is extra practice. It does not count towards your listening score.</p>
        <label for="conversion-answer">Your extra answer</label>
        <textarea id="conversion-answer" maxlength="500">${escapeHTML(texts.extra ?? '')}</textarea>
        <details><summary>Check the extra task</summary><p>${escapeHTML(idea.conversionAnswer)}</p></details></section>` : ''}
    ${lesson.audio || lesson.passage ? `<section class="source" id="whole-text-review" hidden>
      <h5>${lesson.audio ? 'Listen again' : 'Read again'}</h5>
      <p>${lesson.audio ? 'Listen to the whole recording from the start. Listen for the main idea.' : 'Read the whole text again. What is the main idea? Say it in your own words.'}</p>
      <button type="button" class="secondary" id="repeat-text">${lesson.audio ? 'Play the whole recording' : 'Go back to the whole text'}</button>
    </section>` : ''}`;
}

function setupQuiz(lesson) {
  const state = quizRecords[lesson.id] ??= {answers:[],checks:0,plays:0};
  const form = panel.querySelector('#quiz');
  const feedback = panel.querySelector('.feedback');
  const audio = panel.querySelector('#practice-audio');
  const transcript = panel.querySelector('#show-transcript');
  const transcriptHelp = panel.querySelector('#transcript-help');
  const source = panel.querySelector('#practice-source');
  const prediction = panel.querySelector('#prediction');
  const task = panel.querySelector('#read-task');
  const choiceCount = lesson.questions.length;

  function saveState() {
    save('studio-quiz-records',quizRecords);
  }

  function unlockTranscript() {
    if (!transcript) return;
    transcript.disabled = state.checks < 1 && state.plays < 2;
    transcriptHelp.hidden = !transcript.disabled;
  }

  function showFeedback() {
    unlockTranscript();
    if (!state.checks) return;
    panel.querySelectorAll('.question-feedback').forEach((marker, index) => {
      const question = lesson.questions[index];
      const correct = isAnswerCorrect(question,state.answers[index]);
      const expected = question.options?.[question.answer] ?? question.answer[0];
      marker.dataset.result = correct ? 'correct' : 'retry';
      marker.closest('fieldset').querySelectorAll('[data-answer-heart]').forEach(heart => {
        heart.hidden = !correct || Boolean(question.options && heart.parentElement.querySelector('input').value !== state.answers[index]);
      });
      if (correct) {
        const right = question.options ? expected : state.answers[index];
        marker.innerHTML = `<strong>Right: ${escapeHTML(right)}.</strong> ${escapeHTML(question.feedback)}`;
      } else if (state.checks >= 2) {
        marker.textContent = 'Answer: ' + expected + '. ' + question.feedback;
      } else {
        marker.textContent = lesson.audio ? 'Listen to this part again and try once more.' : 'Take another look and try once more.';
      }
    });
    const own = practiceIdeas[lesson.id]?.prompt;
    const done = state.best === choiceCount && (!own || openResponses[lesson.id]?.core);
    if (done && !completed.has(lesson.id)) markDone(lesson);
    panel.querySelector('#next-lesson').hidden = !completed.has(lesson.id);
    let message = state.score + ' of ' + choiceCount + ' right.';
    if (state.score === choiceCount) message = 'Well Done! ' + message;
    if (own && state.best === choiceCount && !openResponses[lesson.id]?.core) {
      message += ' Save your own answer to finish.';
    } else if (state.score < choiceCount) {
      message += state.checks === 1 ? ' Try again to see any answers you missed.' : ' Read the tips and try again.';
    }
    feedback.textContent = message;
    const wrapUp = panel.querySelector('#whole-text-review');
    if (wrapUp) wrapUp.hidden = false;
    const conversion = panel.querySelector('#conversion-extra');
    if (conversion) conversion.hidden = state.checks < 2 && state.best !== choiceCount;
  }

  if (prediction && !prediction.hidden) {
    task.hidden = true;
    prediction.querySelectorAll('[data-guess]').forEach(button => button.onclick = () => {
      prediction.querySelectorAll('[data-guess]').forEach(option => option.setAttribute('aria-pressed',String(option === button)));
    });
    prediction.querySelector('#read-story').onclick = () => {
      readTexts.add(lesson.id);
      prediction.hidden = true;
      task.hidden = false;
      source.focus();
    };
  }
  if (audio) {
    audio.addEventListener('play', () => {
      if (audio.currentTime > .75) return;
      state.plays++;
      saveState();
      unlockTranscript();
    });
    transcript.onclick = () => {
      const box = panel.querySelector('#transcript-text');
      box.hidden = !box.hidden;
      if (!box.hidden) box.textContent = lesson.transcript;
      transcript.textContent = box.hidden ? 'Show transcript' : 'Hide transcript';
      transcript.setAttribute('aria-expanded',String(!box.hidden));
    };
  }
  const repeat = panel.querySelector('#repeat-text');
  if (repeat) repeat.onclick = () => {
    if (audio) {
      audio.currentTime = 0;
      audio.focus();
      audio.play().catch(() => {});
    } else {
      source.focus();
    }
  };
  const ownButton = panel.querySelector('#save-own-answer');
  if (ownButton) ownButton.onclick = () => {
    const responses = [...panel.querySelectorAll('[data-core-answer]')].map(input => input.value.trim());
    const extra = panel.querySelector('#extra-answer').value.trim();
    const notice = panel.querySelector('#own-status');
    if (responses.some(answer => !answer)) {
      notice.textContent = responses.length > 1 ? 'Write an answer on each line first.' : 'Write your answer first.';
      return;
    }
    openResponses[lesson.id] = {core:responses.join('\n'),extra};
    save('studio-open-responses',openResponses);
    notice.textContent = 'Your answer is saved.';
    showFeedback();
  };
  const conversionAnswer = panel.querySelector('#conversion-answer');
  if (conversionAnswer) conversionAnswer.oninput = () => {
    openResponses[lesson.id] = {extra:conversionAnswer.value.trim()};
    save('studio-open-responses',openResponses);
  };
  const downloadOwn = panel.querySelector('#download-own-answer');
  if (downloadOwn) downloadOwn.onclick = () => {
    const core = panel.querySelector('#core-answer').value.trim();
    const extra = panel.querySelector('#extra-answer').value.trim();
    const status = panel.querySelector('#own-status');
    if (!core) {
      status.textContent = 'Write your answer first.';
      return;
    }
    if (downloadWriting(lesson,[core,extra].filter(Boolean).join('\n\n'))) {
      status.textContent = 'Writing downloaded. Upload it to your school assignment.';
    }
  };

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    state.answers = lesson.questions.map((_, index) => String(data.get('q' + index) ?? ''));
    state.checks++;
    state.score = lesson.questions.filter((question,index) => isAnswerCorrect(question,state.answers[index])).length;
    if (state.checks === 1) state.first = state.score;
    state.best = Math.max(state.best ?? 0,state.score);
    saveState();
    showFeedback();
  });
  showFeedback();
}
