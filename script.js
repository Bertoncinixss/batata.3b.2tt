const views = {
  boot: document.getElementById('boot'),
  logo: document.getElementById('logo-screen'),
  menu: document.getElementById('menu-screen'),
  options: document.getElementById('options-screen'),
  quiz: document.getElementById('quiz-screen'),
  result: document.getElementById('result-screen'),
};

function showView(name){
  Object.values(views).forEach(v => v.classList.remove('active'));
  views[name].classList.add('active');
}

// ---- Boot sequence ----
const boot = views.boot;
boot.classList.add('flashing');

setTimeout(() => {
  showView('logo');
  const logo = document.getElementById('pkmnLogo');
  logo.classList.add('drop-in');

  setTimeout(() => {
    document.getElementById('pkmnSubtitle').classList.add('show');
  }, 700);

  setTimeout(() => {
    document.getElementById('copyrightTxt').classList.add('show');
    document.getElementById('pressStart').classList.add('show');
  }, 1300);
}, 1150);

// ---- Press start -> menu ----
let started = false;
function startPressed(){
  if(started) return;
  started = true;
  showView('menu');
  document.getElementById('menuBox').classList.add('slide-in');
}

views.logo.addEventListener('click', startPressed);
window.addEventListener('keydown', (e) => {
  if(views.logo.classList.contains('active') && (e.key === 'Enter' || e.key === ' ')){
    startPressed();
  }
});

// ---- Menu navigation ----
const menuItems = Array.from(document.querySelectorAll('.menu-item:not(.disabled)'));
let selectedIndex = 0;

function updateSelection(){
  menuItems.forEach((item, i) => {
    item.classList.toggle('selected', i === selectedIndex);
  });
}

function moveSelection(dir){
  selectedIndex = (selectedIndex + dir + menuItems.length) % menuItems.length;
  updateSelection();
}

function selectCurrent(){
  const key = menuItems[selectedIndex].dataset.item;
  if(key === 'newgame') startQuiz();
  if(key === 'options') showView('options');
}

menuItems.forEach((item, i) => {
  item.addEventListener('click', () => {
    selectedIndex = i;
    updateSelection();
    selectCurrent();
  });
});

window.addEventListener('keydown', (e) => {
  if(!views.menu.classList.contains('active')) return;
  if(e.key === 'ArrowUp'){ moveSelection(-1); }
  if(e.key === 'ArrowDown'){ moveSelection(1); }
  if(e.key === 'Enter'){ selectCurrent(); }
});

document.getElementById('optBack').addEventListener('click', () => showView('menu'));
document.getElementById('quizBack').addEventListener('click', () => showView('menu'));
window.addEventListener('keydown', (e) => {
  if(e.key === 'Escape'){
    if(views.options.classList.contains('active') || views.quiz.classList.contains('active')){
      showView('menu');
    }
  }
});

// ---- Quiz data ----
const QUESTIONS = [
  {
    q: "QUAL É O PRIMEIRO POKÉMON DA POKÉDEX NACIONAL?",
    options: ["CHARMANDER", "BULBASAUR", "SQUIRTLE", "PIKACHU"],
    correct: 1
  },
  {
    q: "QUE TIPO DE ATAQUE É SUPER EFICAZ CONTRA POKÉMON DO TIPO ÁGUA?",
    options: ["FOGO", "LUTA", "GRAMA", "VOADOR"],
    correct: 2
  },
  {
    q: "QUEM É O PROFESSOR QUE ENTREGA O PRIMEIRO POKÉMON AO JOGADOR EM KANTO?",
    options: ["PROF. CARVALHO", "PROF. FREITAS", "PROF. PINHEIRO", "PROF. PLATANO"],
    correct: 0
  },
  {
    q: "QUAL DESTAS É UMA EVOLUÇÃO DE EEVEE?",
    options: ["CHARMELEON", "VAPOREON", "WARTORTLE", "PIDGEOTTO"],
    correct: 1
  },
  {
    q: "QUANTOS POKÉMON PODEM FICAR NO SEU TIME AO MESMO TEMPO?",
    options: ["4", "5", "6", "8"],
    correct: 2
  }
];

let currentQ = 0;
let score = 0;
let quizSelectedIndex = 0;
let answered = false;

function startQuiz(){
  currentQ = 0;
  score = 0;
  document.getElementById('qTotal').textContent = QUESTIONS.length;
  showView('quiz');
  renderQuestion();
}

function renderQuestion(){
  answered = false;
  quizSelectedIndex = 0;
  document.getElementById('quiz-feedback-phase').style.display = 'none';
  document.getElementById('quiz-question-phase').style.display = 'block';

  document.getElementById('qNum').textContent = currentQ + 1;
  const data = QUESTIONS[currentQ];
  document.getElementById('quizQuestion').textContent = data.q;

  const optsWrap = document.getElementById('quizOptions');
  optsWrap.innerHTML = '';
  data.options.forEach((opt, i) => {
    const div = document.createElement('div');
    div.className = 'menu-item' + (i === 0 ? ' selected' : '');
    div.dataset.index = i;
    div.innerHTML = '<span class="menu-cursor"></span><span>' + opt + '</span>';
    div.addEventListener('click', () => {
      quizSelectedIndex = i;
      updateQuizSelection();
      submitAnswer();
    });
    optsWrap.appendChild(div);
  });
}

function updateQuizSelection(){
  const items = document.querySelectorAll('#quizOptions .menu-item');
  items.forEach((item, i) => item.classList.toggle('selected', i === quizSelectedIndex));
}

function moveQuizSelection(dir){
  const total = QUESTIONS[currentQ].options.length;
  quizSelectedIndex = (quizSelectedIndex + dir + total) % total;
  updateQuizSelection();
}

function submitAnswer(){
  if(answered) return;
  answered = true;
  const data = QUESTIONS[currentQ];
  const isCorrect = quizSelectedIndex === data.correct;
  if(isCorrect) score++;

  document.getElementById('quiz-question-phase').style.display = 'none';
  document.getElementById('quiz-feedback-phase').style.display = 'block';

  const feedbackEl = document.getElementById('feedbackText');
  if(isCorrect){
    feedbackEl.innerHTML = 'ISSO MESMO, TREINADOR!';
  } else {
    feedbackEl.innerHTML = 'ERA ESSA NÃO...<br>A RESPOSTA CERTA ERA:<br><strong>' + data.options[data.correct] + '</strong>';
  }
}

function nextStep(){
  if(!answered) return;
  currentQ++;
  if(currentQ < QUESTIONS.length){
    renderQuestion();
  } else {
    showResult();
  }
}

function showResult(){
  showView('result');
  document.getElementById('resultScore').textContent = score + ' / ' + QUESTIONS.length;
  let msg = '';
  if(score === QUESTIONS.length){
    msg = 'PERFEITO! VOCÊ É UM VERDADEIRO MESTRE POKÉMON!';
  } else if(score >= QUESTIONS.length / 2){
    msg = 'MUITO BEM, TREINADOR! CONTINUE ESTUDANDO A POKÉDEX!';
  } else {
    msg = 'NÃO DESANIME! VOLTE AO LABORATÓRIO E TENTE DE NOVO!';
  }
  document.getElementById('resultMsg').textContent = msg;
}

document.getElementById('quiz-feedback-phase').addEventListener('click', nextStep);
document.getElementById('backToMenuBtn').addEventListener('click', () => showView('menu'));

window.addEventListener('keydown', (e) => {
  if(!views.quiz.classList.contains('active')) return;
  if(!answered){
    if(e.key === 'ArrowUp'){ moveQuizSelection(-1); }
    if(e.key === 'ArrowDown'){ moveQuizSelection(1); }
    if(e.key === 'Enter'){ submitAnswer(); }
  } else {
    if(e.key === 'Enter'){ nextStep(); }
  }
});
