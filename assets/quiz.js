// Shared quiz widget: click-to-answer with immediate feedback.
// Markup convention:
//   <div class="quiz-q" data-answer="b">
//     <p class="q">Question text</p>
//     <button class="opt" data-key="a">Option A</button>
//     ...
//     <p class="why">Explanation shown after answering.</p>
//   </div>
document.addEventListener('click', function (e) {
  var btn = e.target.closest('.quiz-q .opt');
  if (!btn) return;
  var q = btn.closest('.quiz-q');
  if (q.classList.contains('answered')) return;
  q.classList.add('answered');
  var answer = q.getAttribute('data-answer');
  q.querySelectorAll('.opt').forEach(function (o) {
    if (o.getAttribute('data-key') === answer) o.classList.add('correct');
  });
  var correct = btn.getAttribute('data-key') === answer;
  if (!correct) btn.classList.add('incorrect');
  q.setAttribute('data-user', correct ? 'correct' : 'incorrect');
  updateQuizTally();
});

// Quiz module pages (not lessons) add <div id="quiz-score"> to get a live tally.
function updateQuizTally() {
  var out = document.getElementById('quiz-score');
  if (!out) return;
  var total = document.querySelectorAll('.quiz-q').length;
  var right = document.querySelectorAll('.quiz-q[data-user="correct"]').length;
  var txt = 'Answered ' + right + ' of ' + total + ' correctly so far';
  if (right === total) txt = 'Perfect — ' + right + '/' + total + ' correct';
  out.textContent = txt;
}
