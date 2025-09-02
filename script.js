// ------------------ UTIL ------------------
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// Year footer
$('#year').textContent = new Date().getFullYear();

// Intro animation sequence
window.addEventListener('load', () => {
	setTimeout(() => {
		const intro = $('#intro');
		intro.classList.add('exit');
		setTimeout(()=> intro.remove(), 1100);
	}, 3400); // wait for progress bar + small buffer
});

// Theme toggle persistence
const userPref = localStorage.getItem('theme');
if(userPref === 'light') document.body.classList.add('light');
const themeToggle = $('#themeToggle');
themeToggle?.addEventListener('click', () => {
	document.body.classList.toggle('light');
	localStorage.setItem('theme', document.body.classList.contains('light') ? 'light':'dark');
});

// Mobile menu
const menuToggle = $('#menuToggle');
const navLinks = $('#navLinks');
menuToggle?.addEventListener('click', () => {
	menuToggle.classList.toggle('open');
	const open = menuToggle.classList.contains('open');
	navLinks.classList.toggle('open', open);
	menuToggle.setAttribute('aria-expanded', open);
});
navLinks?.addEventListener('click', e => {
	if(e.target.matches('a')) { menuToggle.classList.remove('open'); navLinks.classList.remove('open'); menuToggle.setAttribute('aria-expanded','false'); }
});

// Scroll reveal
const observer = new IntersectionObserver(entries => {
	entries.forEach(en => { if(en.isIntersecting) { en.target.classList.add('visible'); observer.unobserve(en.target); } });
},{ threshold:.15 });
$$('.panel-inner, .mini-card, .area-card, .step, .kpi, .type-card, .skill').forEach(el => { el.classList.add('reveal'); observer.observe(el); });

// Panel background parallax effect (cursor position)
document.addEventListener('pointermove', e => {
	const panels = $$('.panel-inner');
	panels.forEach(p => {
		const rect = p.getBoundingClientRect();
		if(e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
			const x = ((e.clientX - rect.left)/rect.width)*100;
			const y = ((e.clientY - rect.top)/rect.height)*100;
			p.style.setProperty('--mx', x + '%');
			p.style.setProperty('--my', y + '%');
		}
	});
});

// Skills interaction
const skillInfo = $('#skillInfo');
const skillTitle = $('#skillTitle');
const skillDesc = $('#skillDesc');
const skillMap = {
	'Liderazgo':'Influir positivamente, inspirar visión compartida y construir confianza.',
	'Pensamiento Estratégico':'Analizar entorno, anticipar escenarios y alinear recursos para ventajas sostenibles.',
	'Comunicación':'Transmitir ideas con claridad bidireccional fomentando comprensión y feedback.',
	'Análisis de Datos':'Convertir datos en insights accionables sustentando decisiones.',
	'Innovación':'Generar, evaluar y escalar ideas que aportan valor diferenciador.',
	'Negociación':'Construir acuerdos de beneficio mutuo manejando intereses y concesiones.',
	'Gestión del Cambio':'Guiar transiciones minimizando resistencia y consolidando adopción.',
	'Ética':'Mantener integridad, responsabilidad y transparencia en decisiones.',
	'Coaching':'Desarrollar potencial ajeno mediante preguntas, acompañamiento y retroalimentación.',
	'Gestión de Riesgos':'Identificar, evaluar y mitigar amenazas u oportunidades.'
};
$$('.skill').forEach(s => {
	const show = () => {
		$$('.skill').forEach(o=>o.classList.remove('active'));
		s.classList.add('active');
		const key = s.dataset.skill;
		skillTitle.textContent = key;
		skillDesc.textContent = skillMap[key];
	};
	s.addEventListener('mouseenter', show);
	s.addEventListener('focus', show);
	s.addEventListener('click', show);
});

// Highlight nav link based on scroll
const sections = $$('.panel');
const navAnchors = $$('#navLinks a');
const sectionObserver = new IntersectionObserver(entries => {
	entries.forEach(en => {
		if(en.isIntersecting) {
			const id = en.target.id;
			navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + id));
			history.replaceState(null,'','#'+id);
		}
	});
},{ threshold:.45 });
sections.forEach(sec => sectionObserver.observe(sec));

// Reading progress bar
const progressBar = $('#readingProgress span');
const updateProgress = () => {
	const scrollTop = window.scrollY;
	const docHeight = document.documentElement.scrollHeight - window.innerHeight;
	const progress = Math.min(1, scrollTop / docHeight);
	progressBar.style.width = (progress * 100) + '%';
};
window.addEventListener('scroll', updateProgress, { passive:true });
updateProgress();

// Flashcards data
const flashcards = [
	{ q:'Administración', a:'Proceso de planear, organizar, dirigir y controlar recursos para objetivos.' },
	{ q:'Eficiencia vs Eficacia', a:'Eficiencia = uso óptimo de recursos. Eficacia = logro de resultados.' },
	{ q:'Empresa', a:'Unidad socioeconómica que combina recursos para generar valor.' },
	{ q:'Áreas Clave', a:'Dirección, Finanzas, Talento, Operaciones, Marketing, Tecnología...' },
	{ q:'Planeación', a:'Define metas, indicadores, escenarios y riesgos.' },
	{ q:'Organización', a:'Estructura roles, autoridad y coordinación.' },
	{ q:'Dirección', a:'Lidera, motiva, comunica y coordina acción.' },
	{ q:'Control', a:'Mide brechas, analiza causas y ajusta.' },
	{ q:'Desempeño Organizacional', a:'Resultados integrales: valor económico, social e innovación.' },
	{ q:'Destrezas Gerenciales', a:'Técnicas, Humanas, Conceptuales, Digitales, Adaptativas.' }
];
let fcIndex = 0; let fcFlipped = false;
const fcFront = () => $('#flashcard .front');
const fcBack = () => $('#flashcard .back');
const fcCard = () => $('#flashcard');
const updateFlashcard = () => {
	const c = flashcards[fcIndex];
	fcFront().textContent = c.q;
	fcBack().textContent = c.a;
	$('#fcIndex').textContent = fcIndex + 1;
	$('#fcTotal').textContent = flashcards.length;
};
const flipFlashcard = () => { fcFlipped = !fcFlipped; fcCard().classList.toggle('flipped', fcFlipped); };
$('#fcNext')?.addEventListener('click', ()=> { fcIndex = (fcIndex+1)%flashcards.length; fcFlipped=false; fcCard().classList.remove('flipped'); updateFlashcard(); });
$('#fcPrev')?.addEventListener('click', ()=> { fcIndex = (fcIndex-1+flashcards.length)%flashcards.length; fcFlipped=false; fcCard().classList.remove('flipped'); updateFlashcard(); });
$('#fcFlip')?.addEventListener('click', flipFlashcard);
$('#flashcard')?.addEventListener('click', flipFlashcard);
$('#fcShuffle')?.addEventListener('click', ()=> {
	for(let i=flashcards.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [flashcards[i],flashcards[j]]=[flashcards[j],flashcards[i]]; }
	fcIndex=0; fcFlipped=false; fcCard().classList.remove('flipped'); updateFlashcard();
});
if($('#flashcard')) updateFlashcard();

// Quiz logic
const quizQuestions = [
	{ q:'¿Cuál NO es una etapa del proceso administrativo?', options:['Planeación','Innovación','Organización','Control'], correct:1 },
	{ q:'La eficiencia se relaciona principalmente con...', options:['Lograr resultados','Uso óptimo de recursos','Motivar al personal','Satisfacer al cliente'], correct:1 },
	{ q:'Un gerente de nivel medio se enfoca en...', options:['Definir visión corporativa','Supervisar tareas diarias directas','Traducir estrategia en planes operativos','Diseñar productos en laboratorio'], correct:2 },
	{ q:'Las destrezas conceptuales implican...', options:['Manejar herramientas técnicas','Visión sistémica y pensamiento crítico','Empatía y coaching','Negociación externa'], correct:1 },
	{ q:'Balanced Scorecard es un ejemplo de...', options:['Indicador aislado','Herramienta de financiamiento','Marco integral de medición de desempeño','Método de producción en masa'], correct:2 }
];
let currentQ = 0; let score=0; let answered=false;
const quizBox = $('#quizBox');
const startQuizBtn = $('#startQuiz');
const nextBtn = $('#nextQuestion');
const restartBtn = $('#restartQuiz');
const quizQuestionEl = $('#quizQuestion');
const quizOptionsEl = $('#quizOptions');
const quizProgressEl = $('#quizProgress');
const quizScoreEl = $('#quizScore');
const quizFeedbackEl = $('#quizFeedback');

function renderQuestion(){
	const q = quizQuestions[currentQ];
	quizQuestionEl.textContent = q.q;
	quizOptionsEl.innerHTML='';
	q.options.forEach((opt,i)=>{
		const li=document.createElement('li');
		li.textContent=opt; li.tabIndex=0; li.role='button';
		li.addEventListener('click',()=> selectOption(i,li));
		li.addEventListener('keypress',e=>{ if(e.key==='Enter') selectOption(i,li); });
		quizOptionsEl.appendChild(li);
	});
	quizProgressEl.textContent = `Pregunta ${currentQ+1}/${quizQuestions.length}`;
	quizScoreEl.textContent = `Puntaje: ${score}`;
	quizFeedbackEl.textContent=''; answered=false; nextBtn.disabled=true;
}
function selectOption(i,li){ if(answered) return; answered=true; const q=quizQuestions[currentQ]; if(i===q.correct){ li.classList.add('correct'); quizFeedbackEl.textContent='Correcto ✔'; score++; } else { li.classList.add('incorrect'); quizFeedbackEl.textContent='Incorrecto ✖'; [...quizOptionsEl.children][q.correct].classList.add('correct'); }
	quizScoreEl.textContent = `Puntaje: ${score}`; nextBtn.disabled=false; }
function nextQuestion(){ currentQ++; if(currentQ>=quizQuestions.length){ finishQuiz(); } else { renderQuestion(); } }
function finishQuiz(){ quizQuestionEl.textContent = '¡Completado!'; quizOptionsEl.innerHTML=''; quizFeedbackEl.textContent=`Resultado final: ${score} de ${quizQuestions.length}`; nextBtn.hidden=true; restartBtn.hidden=false; }
function restartQuiz(){ currentQ=0; score=0; nextBtn.hidden=false; restartBtn.hidden=true; renderQuestion(); }

startQuizBtn?.addEventListener('click', ()=> { startQuizBtn.parentElement.hidden=true; quizBox.hidden=false; renderQuestion(); });
nextBtn?.addEventListener('click', nextQuestion);
restartBtn?.addEventListener('click', restartQuiz);

// Export / print
$('#printPage')?.addEventListener('click', ()=> window.print());

// Collapse all interactive cards (toggle)
let collapsed=false; $('#collapseAll')?.addEventListener('click', e=> {
	collapsed=!collapsed; document.body.classList.toggle('collapsed', collapsed); e.target.textContent = collapsed? 'Expandir tarjetas' : 'Contraer tarjetas'; });

// Smooth scroll offset (if needed for fixed nav)
document.addEventListener('click', e => {
	if(e.target.matches('a[href^="#"]')) {
		const id = e.target.getAttribute('href').slice(1);
		const target = document.getElementById(id);
		if(target) {
			e.preventDefault();
			const y = target.getBoundingClientRect().top + window.scrollY - 60;
			window.scrollTo({ top:y, behavior:'smooth' });
		}
	}
});

// Custom cursor
const cursor = $('#cursor');
let cursorVisible = false;
document.addEventListener('mousemove', e => {
	cursor.style.top = e.clientY + 'px';
	cursor.style.left = e.clientX + 'px';
	if(!cursorVisible) { cursorVisible = true; cursor.style.opacity = 1; }
});
document.addEventListener('mousedown', () => { cursor.style.transform += ' scale(.75)'; });
document.addEventListener('mouseup', () => { cursor.style.transform = 'translate(-50%,-50%)'; });

// Reduce motion respect
if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	document.body.classList.add('reduced-motion');
	// Remove some heavy animations
	$('#intro')?.classList.add('no-anim');
}

// Export for potential testing
window.__adminPage = { skillMap };
