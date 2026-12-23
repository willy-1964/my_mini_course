// ---------- Light and dark theme ----------

const root = document.documentElement;
const themeButton = document.getElementById("theme-button");

function labelThemeButton() {
  const isDark = root.dataset.theme === "dark";
  themeButton.textContent = isDark ? "Use light theme" : "Use dark theme";
}

themeButton.addEventListener("click", () => {
  const newTheme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = newTheme;
  labelThemeButton();
  try {
    localStorage.setItem("theme", newTheme);
  } catch (error) {
    // Storage is blocked: the theme still changes, but won't be remembered.
  }
});

labelThemeButton();
themeButton.hidden = false;

// ---------- Switching between lessons ----------
// The part of the address after "#" says which lesson to show. This keeps the
// browser's Back button working and lets people link to a single lesson.

const lessons = [...document.querySelectorAll(".lesson")];
const menu = document.getElementById("lesson-menu");
const menuButton = document.getElementById("menu-button");
const menuLinks = [...menu.querySelectorAll("a")];
const previousLink = document.getElementById("previous-link");
const nextLink = document.getElementById("next-link");
const progress = document.getElementById("progress");
const progressBars = [...progress.children];
const courseTitle = document.title;

function headingOf(lesson) {
  return lesson.querySelector("h1").textContent;
}

function setMenuOpen(isOpen) {
  menu.hidden = !isOpen;
  menuButton.setAttribute("aria-expanded", String(isOpen));
}

// The start page is number 0, so a lesson's position is also its number.
// The quiz comes after the last lesson, so it shows every bar filled.
function showProgress(position) {
  const total = progressBars.length;
  progressBars.forEach((bar, index) => {
    bar.classList.toggle("reached", index < position);
  });
  let label = `Lesson ${position} of ${total}`;
  if (position === 0) label = `Before lesson 1 of ${total}`;
  if (position > total) label = `After lesson ${total} of ${total}`;
  progress.setAttribute("aria-label", label);
}

function setPagerLink(link, lesson, label) {
  link.hidden = !lesson;
  if (lesson) {
    link.href = "#" + lesson.id;
    link.textContent = `${label}: ${headingOf(lesson)}`;
  }
}

function showLesson() {
  const wantedId = location.hash.slice(1);
  // An empty or unknown address shows the first section.
  const index = Math.max(0, lessons.findIndex((lesson) => lesson.id === wantedId));
  const current = lessons[index];

  lessons.forEach((lesson) => {
    lesson.hidden = lesson !== current;
  });
  menuLinks.forEach((link) => {
    if (link.hash === "#" + current.id) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  setPagerLink(previousLink, lessons[index - 1], "Previous");
  setPagerLink(nextLink, lessons[index + 1], "Next");
  showProgress(index);
  document.title = `${headingOf(current)} | ${courseTitle}`;
  return current;
}

window.addEventListener("hashchange", () => {
  const current = showLesson();
  // Move focus to the heading so keyboards and screen readers start there.
  current.querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
});

menuButton.addEventListener("click", () => setMenuOpen(menu.hidden));

// Choosing a lesson closes the list, even if it is the lesson already showing.
menuLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

setMenuOpen(false);
menuButton.hidden = false;
progress.hidden = false;
document.getElementById("pager").hidden = false;
showLesson();

// ---------- Quiz ----------

const quizForm = document.getElementById("quiz-form");
const questions = [...quizForm.querySelectorAll("fieldset")];
const quizMessage = document.getElementById("quiz-message");
const checkButton = document.getElementById("check-button");
const retryButton = document.getElementById("retry-button");

function chosenAnswer(question) {
  return question.querySelector("input:checked");
}

quizForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const unanswered = questions.filter((question) => !chosenAnswer(question));
  if (unanswered.length > 0) {
    const numbers = unanswered.map((question) => questions.indexOf(question) + 1);
    quizMessage.textContent = `Still to answer: question ${numbers.join(", ")}.`;
    return;
  }

  let score = 0;
  questions.forEach((question) => {
    const isCorrect = chosenAnswer(question).value === question.dataset.answer;
    if (isCorrect) score += 1;

    const rightLabel = question
      .querySelector(`input[value="${question.dataset.answer}"]`)
      .closest("label");
    question.classList.add(isCorrect ? "correct" : "incorrect");
    rightLabel.classList.add("right-answer");
    question.querySelector(".result").textContent = isCorrect
      ? "Correct."
      : `Not quite. The answer is “${rightLabel.textContent.trim()}”.`;
    question.querySelector(".feedback").hidden = false;
    question.querySelectorAll("input").forEach((input) => {
      input.disabled = true;
    });
  });

  quizMessage.textContent = `You got ${score} out of ${questions.length}. The explanations are under each question.`;
  checkButton.hidden = true;
  retryButton.hidden = false;
  quizMessage.focus();
});

// "Try again" is a reset button, so the browser clears the choices itself.
quizForm.addEventListener("reset", () => {
  questions.forEach((question) => {
    question.classList.remove("correct", "incorrect");
    question.querySelector(".right-answer")?.classList.remove("right-answer");
    question.querySelector(".feedback").hidden = true;
    question.querySelectorAll("input").forEach((input) => {
      input.disabled = false;
    });
  });
  quizMessage.textContent = "";
  checkButton.hidden = false;
  retryButton.hidden = true;
  questions[0].querySelector("input").focus();
});
