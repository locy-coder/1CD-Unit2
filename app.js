const panel = document.querySelector('#activity');
const skillList = document.querySelector('#skills');
const lessonList = document.querySelector('#lessons');
const progressBar = document.querySelector('#progress-bar');
const totalLessons = skills.reduce((count, skill) => count + skill.lessons.length, 0);
const completed = new Set(read('studio-lessons-completed', []));
const drafts = read('studio-lesson-drafts', {});
const attempts = new Map();
const selectedLessons = skills.map(() => 0);
let selectedSkill = 0;
let stage = 'learn';
let stopRecorder;

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* Activities remain usable without browser storage. */ }
}

function escapeHTML(value) {
  const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
  return String(value).replace(/[&<>"']/g, character => entities[character]);
}

function currentLesson() {
  return skills[selectedSkill].lessons[selectedLessons[selectedSkill]];
}

function updateProgress() {
  const count = skills.flatMap(skill => skill.lessons).filter(lesson => completed.has(lesson.id)).length;
  document.querySelector('#progress').textContent = count + ' of ' + totalLessons + ' lessons done';
  progressBar.value = count;
  skillList.querySelectorAll('button').forEach((button, index) => {
    const skill = skills[index];
    const finished = skill.lessons.every(lesson => completed.has(lesson.id));
    button.setAttribute('aria-pressed', String(selectedSkill === index));
    button.querySelector('.skill-status').textContent = finished ? '✓ All lessons done' : skill.description;
  });
  lessonList.querySelectorAll('button').forEach((button, index) => {
    const complete = completed.has(skills[selectedSkill].lessons[index].id);
    button.querySelector('.lesson-check').textContent = complete ? '✓' : '';
    button.querySelector('.completion-label').textContent = complete ? ' (done)' : '';
  });
}

function markDone(lesson) {
  completed.add(lesson.id);
  save('studio-lessons-completed', [...completed]);
  updateProgress();
}

function renderLessons() {
  const skill = skills[selectedSkill];
  lessonList.style.setProperty('--tint', skill.color);
  lessonList.innerHTML = `<div class="lesson-nav-heading"><span class="nav-icon" aria-hidden="true">${skill.icon}</span><h3>${skill.name} lessons</h3></div>`;
  skill.lessons.forEach((lesson, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lesson-button';
    button.setAttribute('aria-pressed', String(index === selectedLessons[selectedSkill]));
    button.innerHTML = `<span class="selection-star" aria-hidden="true"></span><span>${escapeHTML(lesson.title)}<span class="sr-only completion-label"></span></span><span class="lesson-check" aria-hidden="true"></span>`;
    button.addEventListener('click', () => {
      selectedLessons[selectedSkill] = index;
      stage = 'learn';
      renderActivity(true);
    });
    lessonList.append(button);
  });
  updateProgress();
}

function renderGuideText(text) {
  let html = '';
  let start = 0;
  for (const match of text.matchAll(/\[\[(\d+)\|([^\]]+)\]\]/g)) {
    const [token, number, words] = match;
    html += escapeHTML(text.slice(start, match.index));
    html += `<mark class="guide-mark">${escapeHTML(words)}</mark><sup class="guide-cue" aria-hidden="true">${number}</sup>`;
    start = match.index + token.length;
  }
  return html + escapeHTML(text.slice(start));
}

function renderExplanation(lesson) {
  const guide = guides[lesson.id];
  const audioLabel = guide.audioTip ? 'Listen to the example and tip' : 'Listen to the example';
  const instruction = lesson.demoAudio
    ? audioLabel + '. Read along below.'
    : 'Read the example. Look at the underlined words.';
  return `<p class="goal">${escapeHTML(lesson.goal)}</p>
    <div class="example guide">
      <span class="example-mark" aria-hidden="true">✳</span><h4>Example</h4>
      <p>${instruction}</p>
      ${lesson.demoAudio ? `<audio controls preload="none" src="${escapeHTML(lesson.demoAudio)}" aria-label="${audioLabel}"></audio>` : ''}
      <div class="guide-paper">
        <h5>${renderGuideText(guide.title)}</h5>
        ${guide.lines.map(line => `<p>${renderGuideText(line)}</p>`).join('')}
      </div>
      ${guide.audioTip ? `<p><strong>Speaking tip.</strong> ${escapeHTML(guide.audioTip)}</p>` : ''}
      <h5 class="guide-notes-title">What to look for</h5>
      <ol class="guide-steps">${guide.steps.map(([label, detail]) =>
        `<li><strong>${escapeHTML(label)}</strong><p>${escapeHTML(detail)}</p></li>`
      ).join('')}</ol>
    </div>
    <p class="tip"><span aria-hidden="true">✦</span><strong>Tip.</strong> ${escapeHTML(lesson.tip)}</p>
    <button class="action" type="button" id="start-practice">Start practice</button>`;
}

function renderPassage(lesson) {
  if (!lesson.passage) return '';
  const [title, ...paragraphs] = lesson.passage;
  return `<section class="source">${lesson.art ? `<img class="passage-art" src="art/${lesson.art}.webp" alt="" width="344" height="344">` : ''}<h5>${escapeHTML(title)}</h5>${paragraphs.map(text => `<p>${escapeHTML(text)}</p>`).join('')}</section>`;
}

function renderQuiz(lesson) {
  const previous = attempts.get(lesson.id);
  return `<form id="quiz" autocomplete="off">${lesson.questions.map((question, index) => {
    const name = 'q' + index;
    const value = previous?.answers[index] ?? '';
    const input = question.options ? question.options.map((option, optionIndex) =>
      `<label class="option"><input type="radio" name="${name}" value="${optionIndex}" ${value === String(optionIndex) ? 'checked' : ''} required><span>${escapeHTML(option)}</span></label>`
    ).join('') : `<label class="sr-only" for="${name}">Answer ${index + 1}</label><input class="short-answer" id="${name}" name="${name}" value="${escapeHTML(value)}" required>`;
    return `<fieldset class="question"><legend><span class="question-number">${index + 1}</span> ${escapeHTML(question.prompt)}</legend>${input}<p class="question-feedback"></p></fieldset>`;
  }).join('')}<button class="action" type="submit">Check answers</button></form>`;
}

function renderOpenTask(lesson) {
  return `<ol class="task-steps">${lesson.steps.map(step => `<li>${escapeHTML(step)}</li>`).join('')}</ol>${lesson.speaking ?
    renderSpeakingRecorder() :
    '<label for="draft"><strong>Your writing</strong></label><textarea id="draft" placeholder="Write here…"></textarea><p id="words"></p>'}
    ${lesson.model ? `<details class="model"><summary>Example answer</summary><p>${escapeHTML(lesson.model)}</p></details>` : ''}
    <fieldset class="checklist"><legend>Check your work</legend>${lesson.checks.map((check, index) =>
      `<label><input type="checkbox" value="${index}"> ${escapeHTML(check)}</label>`
    ).join('')}</fieldset>
    <button class="action" id="done" type="button">Done</button>`;
}

function renderPractice(lesson) {
  return `<h4 class="task-title">${escapeHTML(lesson.task)}</h4>
    ${lesson.audio ? '<p>Read the questions. Press play and write short answers.</p>' : ''}
    ${renderPassage(lesson)}
    ${lesson.audio ? `<div class="listen-player"><span aria-hidden="true">♫</span><audio controls preload="none" src="${escapeHTML(lesson.audio)}" aria-label="${escapeHTML(lesson.task)}"></audio></div><details class="transcript"><summary>Read what you hear</summary><p>${escapeHTML(lesson.transcript)}</p></details>` : ''}
    ${lesson.questions && !lesson.audio ? '<p>Choose one answer for each question.</p>' : ''}
    ${lesson.questions ? renderQuiz(lesson) : renderOpenTask(lesson)}
    <p class="feedback" role="status"></p>
    <button class="secondary next-lesson" id="next-lesson" type="button" hidden>Next lesson</button>`;
}

function renderActivity(moveFocus = false) {
  stopRecorder?.();
  stopRecorder = undefined;
  panel.querySelector('audio')?.pause();
  const skill = skills[selectedSkill];
  const lesson = currentLesson();
  const practising = stage === 'practice';
  lessonList.querySelectorAll('button').forEach((button, index) =>
    button.setAttribute('aria-pressed', String(index === selectedLessons[selectedSkill]))
  );
  panel.style.setProperty('--tint', skill.color);
  panel.innerHTML = `<div class="exercise">
    <div class="lesson-heading">
      <div class="lesson-heading-copy"><p class="eyebrow">${skill.name}</p><h3 tabindex="-1" id="activity-title">${escapeHTML(lesson.title)}</h3></div>
      <div class="lesson-photo" aria-hidden="true"><img src="art/${lesson.art || skill.art}.webp" alt="" width="344" height="344"></div>
    </div>
    <div class="lesson-body"><div class="stages" role="group" aria-label="Lesson stage">
      <button type="button" data-stage="learn" aria-pressed="${!practising}"><span class="selection-star" aria-hidden="true"><b>1</b></span> Learn</button>
      <button type="button" data-stage="practice" aria-pressed="${practising}"><span class="selection-star" aria-hidden="true"><b>2</b></span> Practise</button>
    </div>
    ${practising ? renderPractice(lesson) : renderExplanation(lesson)}
    </div></div>`;
  panel.querySelectorAll('[data-stage]').forEach(button => button.addEventListener('click', () => changeStage(button.dataset.stage)));
  if (!practising) panel.querySelector('#start-practice').onclick = () => changeStage('practice');
  else {
    if (lesson.questions) setupQuiz(lesson);
    else setupOpenTask(lesson);
    setupNext();
  }
  if (moveFocus) panel.querySelector('h3').focus();
}

function changeStage(nextStage) {
  if (stage === nextStage) return;
  stage = nextStage;
  renderActivity(true);
}

function normalizeAnswer(answer) {
  return answer.toLowerCase().trim().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/[.,?!]+$/, '');
}

function showQuizFeedback(lesson, answers) {
  let score = 0;
  panel.querySelectorAll('.question-feedback').forEach((feedback, index) => {
    const question = lesson.questions[index];
    const answer = answers[index];
    const correct = question.options ? answer === String(question.answer) :
      question.answer.some(expected => normalizeAnswer(answer) === normalizeAnswer(expected));
    score += Number(correct);
    const expected = question.options?.[question.answer] ?? question.answer[0];
    feedback.dataset.result = correct ? 'correct' : 'retry';
    feedback.textContent = (correct ? 'Correct. ' : 'Answer: ' + expected + '. ') + question.feedback;
  });
  if (score === lesson.questions.length) markDone(lesson);
  const result = score + ' of ' + lesson.questions.length + ' correct.';
  panel.querySelector('.feedback').textContent = result + (completed.has(lesson.id) ? ' Lesson done.' : ' Read the answers and try again.');
  panel.querySelector('#next-lesson').hidden = !completed.has(lesson.id);
}

function setupQuiz(lesson) {
  const form = panel.querySelector('#quiz');
  const previous = attempts.get(lesson.id);
  if (previous) showQuizFeedback(lesson, previous.answers);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const answers = lesson.questions.map((_, index) => String(data.get('q' + index)));
    attempts.set(lesson.id, {answers});
    showQuizFeedback(lesson, answers);
  });
}

function setupDraft(lesson) {
  const input = panel.querySelector('#draft');
  const words = panel.querySelector('#words');
  const update = () => {
    const count = input.value.trim().split(/\s+/).filter(Boolean).length;
    words.textContent = count + (count === 1 ? ' word' : ' words');
  };
  input.value = drafts[lesson.id] ?? '';
  update();
  input.addEventListener('input', () => {
    drafts[lesson.id] = input.value;
    save('studio-lesson-drafts', drafts);
    update();
  });
  return input;
}

function setupOpenTask(lesson) {
  const draft = lesson.speaking ? null : setupDraft(lesson);
  if (lesson.speaking) {
    stopRecorder = setupSpeakingRecorder(panel.querySelector(".speaking-recorder"), lesson.id);
  }
  const feedback = panel.querySelector('.feedback');
  const next = panel.querySelector('#next-lesson');
  const checks = [...panel.querySelectorAll('.checklist input')];
  const previous = attempts.get(lesson.id);
  if (previous) checks.forEach((input, index) => input.checked = previous.checks[index]);
  checks.forEach(input => input.addEventListener('change', () =>
    attempts.set(lesson.id, {checks:checks.map(check => check.checked)})
  ));
  if (completed.has(lesson.id)) {
    feedback.textContent = 'Lesson done.';
    next.hidden = false;
  }
  panel.querySelector('#done').onclick = () => {
    if ((draft && !draft.value.trim()) || !checks.every(input => input.checked)) {
      feedback.textContent = 'Finish the task. Then tick every box.';
      return;
    }
    markDone(lesson);
    feedback.textContent = 'Lesson done.';
    next.hidden = false;
  };
}

function setupNext() {
  const next = panel.querySelector('#next-lesson');
  if (completed.has(currentLesson().id)) next.hidden = false;
  const lastInSkill = selectedLessons[selectedSkill] === skills[selectedSkill].lessons.length - 1;
  if (lastInSkill) next.textContent = selectedSkill === skills.length - 1 ? 'Choose a skill' : 'Next skill';
  next.onclick = () => {
    if (!lastInSkill) {
      selectedLessons[selectedSkill]++;
    } else if (selectedSkill < skills.length - 1) {
      selectedSkill++;
      selectedLessons[selectedSkill] = 0;
    } else {
      document.querySelector('#practice').scrollIntoView();
      skillList.querySelector('button').focus();
      return;
    }
    stage = 'learn';
    renderLessons();
    renderActivity(true);
  };
}

progressBar.max = totalLessons;
skills.forEach((skill, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'skill';
  button.style.setProperty('--card', skill.color);
  button.innerHTML = `<span class="skill-visual"><img class="skill-art" src="art/${skill.art}.webp" alt="" width="344" height="344"><span class="selection-star skill-state" aria-hidden="true"></span></span><span class="skill-info"><b>${skill.name}</b><small class="skill-status"></small></span>`;
  button.addEventListener('click', () => {
    selectedSkill = index;
    stage = 'learn';
    renderLessons();
    renderActivity();
    lessonList.querySelector('[aria-pressed="true"]').focus();
  });
  skillList.append(button);
});
renderLessons();
renderActivity();
