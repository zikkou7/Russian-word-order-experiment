/* GitHub Pages frontend. Configure APPS_SCRIPT_URL in this file before deployment. */
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz2hIIeRFYRs2fXDPtHiUuPtHyC9y9BO3fTOoZ5MwCW0ID9PnRiZahdiNtdGTGQUu1l/exec';
const EMAIL = 'matrosovavaleria405@gmail.com';
const app = document.getElementById('app');
const progressFill = document.getElementById('progressFill');
const params = new URLSearchParams(location.search);
const group = params.get('group') === 'monolingual' ? 'monolingual' : 'bilingual';
let stage = 'consent', participant = {}, questionnaire = {}, trials = [], trialIndex = 0, currentTrialStart = 0, fixationTimer = null;
let experimentStart = null, completedTrials = [], assignedList = 1, submitInProgress = false;
const isBilingual = group === 'bilingual';
const groupLabel = isBilingual ? 'якутско-русских билингвов' : 'русскоязычных монолингвов';
const educationOptions = ['Основное общее (9 классов)','Среднее общее (11 классов)','Среднее профессиональное (техникум/колледж)','Высшее (бакалавриат/магистратура/специалитет)','Аспирантура','Другое'];
const scaleOptions = Array.from({length:11},(_,i)=>String(i));
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setProgress(p){progressFill.style.width=Math.max(0,Math.min(100,p))+'%';}
function panel(html){app.innerHTML=`<div class="panel">${html}</div>`;}
function field(name,label,type='text',opts={}){
 const req=opts.required===false?'':'required';
 if(type==='select') return `<div class="field"><label for="${name}">${label}</label><select id="${name}" name="${name}" ${req}><option value="">Выберите ответ</option>${(opts.options||[]).map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('')}</select></div>`;
 if(type==='textarea') return `<div class="field"><label for="${name}">${label}</label><textarea id="${name}" name="${name}" ${req}></textarea></div>`;
 if(type==='radio') return `<fieldset class="field"><legend>${label}</legend><div class="choices">${(opts.options||[]).map((x,i)=>`<label><input type="radio" name="${name}" value="${escapeHtml(x)}" ${i===0&&opts.defaultFirst?'checked':''} ${req}> ${escapeHtml(x)}</label>`).join('')}</div></fieldset>`;
 return `<div class="field"><label for="${name}">${label}</label><input id="${name}" name="${name}" type="${type}" ${req} ${opts.min!==undefined?`min="${opts.min}"`:''} ${opts.max!==undefined?`max="${opts.max}"`:''} ${opts.placeholder?`placeholder="${escapeHtml(opts.placeholder)}"`:''}></div>`;
}
function readForm(form){const out={};new FormData(form).forEach((v,k)=>{if(out[k]!==undefined){out[k]=Array.isArray(out[k])?[...out[k],v]:[out[k],v]}else out[k]=v});return out;}
function makeCode(){return 'YK-'+Math.random().toString(36).slice(2,8).toUpperCase();}

function renderConsent(){
  stage = 'consent';
  setProgress(3);

  panel(`<h1>Здравствуйте!</h1>

<p>Спасибо, что согласились принять участие в нашем эксперименте.</p>

<p>Мы исследуем то, как люди, владеющие одним или двумя языками, читают предложения.</p>

<p>Эксперимент займёт примерно <strong>20–25 минут</strong>. Сначала нужно будет ознакомиться с информированным согласием, ответить на вопросы анкеты о языковом опыте и владении языками, прочитать инструкцию, а затем выполнять задание: читать контекстные предложения и печатать ответ. Проходите эксперимент на компьютере, ноутбуке или планшете.</p>

<p>Вы можете участвовать, если:</p>
<ul>
<li>вам исполнилось 18 лет;</li>
<li>у вас нет диагностированных психических или неврологических расстройств;</li>
${isBilingual ? '<li>вы являетесь носителем якутского и русского языков.</li>' : ''}
</ul>

<p><strong>Добровольность участия.</strong> Участие добровольно. Вы можете отказаться от участия сейчас или прекратить его на любом этапе без негативных последствий.</p>

<p><strong>Конфиденциальность и обработка данных.</strong> В исследовании используется индивидуальный код участника. Пожалуйста, не вводите ФИО, точную дату рождения или другие прямые идентификаторы. Данные будут храниться на защищённых электронных носителях, доступны исследователю и не будут передаваться третьим лицам; результаты будут представлены в обобщённом виде.</p>

<p>По вопросам об исследовании можно написать: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>

<p><strong>Подтверждение согласия.</strong> Подписывая данную форму информированного согласия, я подтверждаю, что прочитал(а) и понял(а) цели, процедуру, методы и возможные неудобства участия в исследовании. У меня была возможность задать все интересующие меня вопросы. Я получил(а) удовлетворительные ответы и уточнения по всем вопросам, интересовавшим меня в связи с данным исследованием. Я даю своё согласие на участие в исследовании.</p>

<form id="consentForm">
<div class="field"><label><input type="checkbox" name="consent" value="yes" required> Я подтверждаю информированное согласие на участие в эксперименте.</label></div>
${field('adult','Подтверждаю, что мне исполнилось 18 лет','radio',{options:['Да'],required:true})}
${field('healthScreen','Есть ли у вас диагностированные психические или неврологические расстройства?','radio',{options:['Нет','Да'],required:true})}
<div class="buttons"><button class="btn" type="submit">Продолжить</button></div>
</form>

<p class="small">Ответ на вопрос о здоровье используется только для проверки критериев участия и не сохраняется в таблице исследования. Если вы выберете «Да», продолжить участие будет нельзя.</p>`);

  document.getElementById('consentForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = readForm(e.currentTarget);

    if (f.healthScreen === 'Да') {
      panel('<div class="success"><h1>Спасибо за интерес к исследованию</h1><p>К сожалению, по критериям данного исследования вы не можете продолжить участие.</p></div>');
      return;
    }

    participant = {
      group,
      consent: true,
      participant_code: makeCode(),
      consent_timestamp: new Date().toISOString()
    };

    renderQuestionnaire();
  });
}
function renderQuestionnaire(){stage='questionnaire';setProgress(10);if(isBilingual)renderBilingualQuestionnaire();else renderMonolingualQuestionnaire();}
function renderMonolingualQuestionnaire(){panel(`<h1>Анкета</h1><p class="muted">Пожалуйста, ответьте на вопросы. Не указывайте имя или фамилию.</p><form id="questionnaireForm">
<div class="field"><label>Ваш индивидуальный код участника</label><div class="note"><strong>${participant.participant_code}</strong><p class="small">Используйте этот код для обозначения своих ответов. Он не содержит даты рождения или инициалов.</p></div><input type="hidden" name="participant_code" value="${participant.participant_code}"></div>
${field('gender','Пол','radio',{options:['Мужской','Женский']})}
${field('native_language','Родной язык','radio',{options:['Русский','Другой']})}
${field('native_language_other','Если выбрали «Другой», укажите язык','text',{required:false})}
${field('other_native_languages','Другие родные языки (если есть)','text',{required:false})}
${field('education','Законченное образование','select',{options:educationOptions})}
${field('education_other','Если выбрали «Другое», уточните','text',{required:false})}
${field('age','Возраст (полных лет)','number',{min:18,max:120})}
<div class="buttons"><button class="btn" type="submit">Далее</button></div></form>`);
 document.getElementById('questionnaireForm').addEventListener('submit',e=>{e.preventDefault();questionnaire=readForm(e.currentTarget);participant.participant_code=questionnaire.participant_code;renderInstructions();});}

function languageTable(name,label){
 const optional = name.startsWith('other');
 return `<div class="field"><label>${label}</label><div class="grid3">${field(name+'_understand','Понимание','select',{options:scaleOptions,required:!optional})}${field(name+'_speak','Говорение','select',{options:scaleOptions,required:!optional})}${field(name+'_read','Чтение','select',{options:scaleOptions,required:!optional})}</div></div>`;
}
function renderBilingualQuestionnaire(){
 const useRows=['Чтение','Просмотр телевизора','Переписка (мессенджеры и т. п.)','Социальные сети','Заметки и списки','Радио, подкасты или музыка','Общение с семьёй','Общение с друзьями'];
 const useOptions=['Только якутский','В основном якутский','Якутский и русский в равной степени','В основном русский','Только русский'];
 const langSlots=[1,2,3,4,5].map(i=>field('known_language_'+i,`Язык № ${i} (по уровню владения; № 1 — лучший)`,'text',{required:i===1})).join('');
 const orderSlots=[1,2,3,4,5].map(i=>field('acquisition_order_'+i,`Язык № ${i} (в порядке освоения; № 1 — родной)`,'text',{required:i===1})).join('');
 const usePercent=['yakut','russian','other1','other2','other3'].map((k,i)=>field('current_use_'+k,['Якутский: %','Русский: %','Другой язык 1: %','Другой язык 2: %','Другой язык 3: %'][i],'number',{min:0,max:100,required:i<2})).join('');
 const readPercent=['yakut','russian','other1','other2','other3'].map((k,i)=>field('reading_preference_'+k,['Якутский: %','Русский: %','Другой язык 1: %','Другой язык 2: %','Другой язык 3: %'][i],'number',{min:0,max:100,required:i<2})).join('');
 const useSituation=useRows.map((r,i)=>field('use_situation_'+(i+1),r,'select',{options:useOptions})).join('');
 const languageRows=['Якутский','Русский','Другой язык 1','Другой язык 2'].map((lang,i)=>`<div class="section"><h2>${lang}</h2><div class="grid2">${field('age_started_'+i,'Возраст начала освоения','number',{min:0,max:100,required:i<2})}${field('age_fluent_speaking_'+i,'Возраст, когда начали бегло говорить','number',{min:0,max:100,required:false})}${field('age_started_reading_'+i,'Возраст начала чтения','number',{min:0,max:100,required:false})}${field('age_fluent_reading_'+i,'Возраст, когда начали бегло читать','number',{min:0,max:100,required:false})}</div></div>`).join('');
 panel(`<h1>Анкета о языковом опыте</h1><p class="muted">Сокращённая русскоязычная версия LEAP-Q для малых языков России. Отвечайте исходя из вашего опыта использования якутского и русского языков.</p><form id="questionnaireForm">
<div class="note"><strong>Код участника: ${participant.participant_code}</strong><p class="small">Код автоматически создан и не включает ваши инициалы или дату рождения.</p></div>
${field('age','Возраст (полных лет)','number',{min:18,max:120})}
${field('gender','Пол','radio',{options:['Мужчина','Женщина']})}
<div class="section"><h2>1. Языки, которыми вы владеете</h2><p>Перечислите языки по уровню владения в порядке убывания.</p>${langSlots}</div>
<div class="section"><h2>2. Порядок освоения языков</h2><p>Перечислите языки в порядке их освоения, начиная с родного.</p>${orderSlots}</div>
<div class="section"><h2>3. Использование языков в настоящее время</h2><p>Укажите проценты. Сумма должна составлять 100%.</p><div class="grid2">${usePercent}</div></div>
<div class="section"><h2>4. Предпочтительный язык чтения</h2><p>Представьте, что текст доступен на всех языках, которыми вы владеете, а оригинал написан на неизвестном вам языке. Укажите проценты; сумма должна составлять 100%.</p><div class="grid2">${readPercent}</div></div>
<div class="section"><h2>5. Образование</h2>${field('years_education','Сколько лет вы обучались в образовательных учреждениях (всего)?','number',{min:0,max:40})}${field('education','Самый высокий уровень образования','select',{options:['Менее среднего общего','Среднее общее','Среднее специальное/техническое','Неоконченный бакалавриат','Бакалавриат','Неоконченное высшее','Неоконченная магистратура','Магистратура/специалитет','Кандидат наук/доктор наук','Другое']})}${field('education_other','Если выбрали «Другое», уточните','text',{required:false})}</div>
<div class="section"><h2>6. Использование якутского и русского языков</h2><p>Отметьте, какой язык вы используете в каждой ситуации.</p>${useSituation}</div>
<div class="section"><h2>7. Возраст освоения языков</h2><p>Если не помните точный возраст, укажите приблизительный. Не применимые поля можно оставить пустыми.</p>${languageRows}</div>
<div class="section"><h2>8. Самооценка владения языками</h2><p>Оцените понимание устной речи, говорение и чтение по шкале от 0 (нулевой уровень) до 10 (совершенный уровень).</p>${languageTable('yakut_level','Якутский язык')}${languageTable('russian_level','Русский язык')}${languageTable('other1_level','Другой язык 1 (если есть)')}${field('other1_language_name','Название другого языка 1','text',{required:false})}${languageTable('other2_level','Другой язык 2 (если есть)')}${field('other2_language_name','Название другого языка 2','text',{required:false})}</div>
<div class="buttons"><button class="btn" type="submit">Далее</button></div></form>`);
 document.getElementById('questionnaireForm').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget;if(!f.reportValidity())return;const data=readForm(f);const sumKeys=(prefix)=>['yakut','russian','other1','other2','other3'].map(k=>Number(data[prefix+k]||0)).reduce((a,b)=>a+b,0);if(sumKeys('current_use_')!==100){alert('В вопросе о текущем использовании языков сумма процентов должна составлять 100%.');return;}if(sumKeys('reading_preference_')!==100){alert('В вопросе о предпочтении чтения сумма процентов должна составлять 100%.');return;}questionnaire=data;participant.participant_code=data.participant_code||participant.participant_code;renderInstructions();});
}
function renderInstructions(){stage='instructions';setProgress(18);panel(`<h1>Инструкция</h1><p>Пожалуйста, внимательно прочитайте инструкцию.</p><p>Вам будут предъявляться контекстные предложения и три слова в начальной форме, выделенные крупным шрифтом. Ваше задание — прочитать контекст и самостоятельно составить ответ, используя все три слова. Вы можете изменять их форму.</p><div class="note"><strong>Пример</strong><p>— Привет! Как дела?</p><p><strong>Слова для ответа:</strong> ХОРОШО, Я, ВСЁ, У</p><p><strong>Ответ:</strong> У меня всё хорошо.</p></div><p>Старайтесь выполнять задания, не задумываясь слишком долго. Помните, что нет правильных и неправильных ответов, мы не проверяем ваши знания.</p><p>Во время эксперимента вам будет предложен отдых после каждых 20 заданий. Перед каждым заданием в центре экрана на короткое время появится крест. После него появится контекст и слова для ответа. Введите ответ в поле внизу и нажмите «Далее».</p><div class="buttons"><button id="startButton" class="btn">Начать эксперимент</button></div>`);document.getElementById('startButton').addEventListener('click',startExperiment);}
async function loadStimuli(){const r=await fetch('stimuli.json');if(!r.ok)throw new Error('Не удалось загрузить список стимулов');return r.json();}
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}

async function allocateList() {
  return new Promise((resolve, reject) => {
    const frame = document.getElementById('saveFrame');
    if (!frame) {
      reject(new Error('Не найден iframe для связи с сервером'));
      return;
    }

    let finished = false;

    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      clearTimeout(timer);
    };

    const finish = (callback, value) => {
      if (finished) return;
      finished = true;
      cleanup();
      callback(value);
    };

    const onMessage = (event) => {
      if (!event.data || event.data.type !== 'word-order-save') return;

      const message = String(event.data.message || '');
      const match = message.match(/assigned_list:(\d+)/);

      if (event.data.ok && match && Number(match[1]) >= 1 && Number(match[1]) <= 3) {
        finish(resolve, Number(match[1]));
      } else {
        finish(reject, new Error('Не удалось получить номер списка от сервера'));
      }
    };

    const timer = setTimeout(() => {
      finish(reject, new Error('Сервер не ответил при назначении списка. Попробуйте позже.'));
    }, 15000);

    window.addEventListener('message', onMessage);

    const form = document.createElement('form');
    form.method = 'POST';
    form.action = APPS_SCRIPT_URL;
    form.target = 'saveFrame';
    form.style.display = 'none';

    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'payload';
    input.value = JSON.stringify({
      action: 'allocate_list',
      group: group
    });

    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
    setTimeout(() => form.remove(), 2000);
  });
}


async function startExperiment() {
  try {
    const data = await loadStimuli();

    assignedList = await allocateList();

    trials = shuffle(data.lists[assignedList - 1]).map((t, i) => ({
      ...t,
      displayWords: shuffle(t.words),
      presentationIndex: i + 1
    }));

    trialIndex = 0;
    completedTrials = [];
    experimentStart = performance.now();
    showFixation();
  } catch (err) {
    panel(`<h1>Ошибка запуска</h1><p>${escapeHtml(err.message)}. Попробуйте обновить страницу или сообщите исследователю.</p>`);
  }
}

function showFixation(){stage='fixation';setProgress(20+70*(trialIndex/60));panel('<div class="cross">+</div>');fixationTimer=setTimeout(showTrial,500);}
function showTrial(){stage='trial';const t=trials[trialIndex];currentTrialStart=performance.now();setProgress(20+70*(trialIndex/60));panel(`<div class="trial-footer"><span class="pill">Задание ${trialIndex+1} из ${trials.length}</span><span class="counter">Прочитайте контекст и составьте ответ</span></div><div class="trial-context">${escapeHtml(t.context)}</div><div class="word-label">Слова для ответа</div><div class="wordbank">${t.displayWords.map(w=>`<span class="word-chip">${escapeHtml(w.toLocaleUpperCase('ru-RU'))}</span>`).join('')}</div><form id="answerForm" class="answer-area"><label for="answer" class="field"><strong>Ваш ответ</strong></label><input id="answer" name="answer" class="answer-input" type="text" autocomplete="off" required aria-label="Введите ответ"><div class="trial-footer"><span class="small">Введите полное предложение.</span><button class="btn" type="submit">${trialIndex===trials.length-1?'Завершить':'Далее'}</button></div></form>`);const input=document.getElementById('answer');input.focus();document.getElementById('answerForm').addEventListener('submit',e=>{e.preventDefault();const answer=input.value.trim();if(!answer)return;const rt=Math.round(performance.now()-currentTrialStart);const classified=classifyOrder(answer,t);if(['он','она','оно','они'].includes(norm(t.object))){classified.review=true;if(classified.confidence==='высокая')classified.confidence='средняя';}completedTrials.push({id:t.id,list:assignedList,condition:t.condition,context:t.context,subject:t.subject,object:t.object,verb:t.verb,display_words:t.displayWords.join(' | '),answer,order:classified.order,order_confidence:classified.confidence,needs_manual_review:classified.review,rt_ms:rt});trialIndex++;if(trialIndex>=trials.length){renderSave();}else if(trialIndex%20===0){renderBreak();}else{showFixation();}});}
function renderBreak(){stage='break';setProgress(20+70*(trialIndex/trials.length));panel(`<div class="break-screen"><h1>Сейчас вы можете отдохнуть.</h1><p>Когда будете готовы, нажмите на кнопку.</p><div class="buttons"><button class="btn" id="continueExperiment">Продолжить эксперимент</button></div></div>`);document.getElementById('continueExperiment').addEventListener('click',showFixation);}
const verbIrregular={
 'съесть':['съел','съела','съели','съешь','съедят'], 'найти':['нашел','нашёл','нашла','нашли','найдет','найдёт'],
 'принести':['принес','принёс','принесла','принесли','принесет','принесёт'], 'испечь':['испек','испёк','испекла','испекли'],
 'взять':['взял','взяла','взяли','возьмет','возьмёт'], 'помыть':['помыл','помыла','помыли'], 'назначить':['назначил','назначила','назначили'],
 'перепутать':['перепутал','перепутала','перепутали'], 'сделать':['сделал','сделала','сделали'],
 'прочитать':['прочитал','прочитала','прочитали'], 'сфотографировать':['сфотографировал','сфотографировала','сфотографировали']
};
function norm(s){return String(s||'').toLocaleLowerCase('ru-RU').replace(/ё/g,'е').replace(/[^а-яa-z-]/giu,'');}
function roleVariants(lemma,role){const n=norm(lemma);if(role==='subject' && n==='отец')return ['отец','отца','отцу','отцом','отце'];if(role==='object'&&['оно','он','она','они'].includes(n))return ['его','ее','их','ему','ей','им','него','нее','них','ним','ней','нею','ею'];
 let out=[n];
 if(role==='verb'){
  if(verbIrregular[n])out.push(...verbIrregular[n].map(norm));
  let stem=n.replace(/(ться|тись|чься|ть|ти|чь)$/u,'');out.push(stem);
  if(stem.endsWith('а'))out.push(stem.slice(0,-1));
  if(stem.endsWith('и'))out.push(stem.slice(0,-1));
 }else{
  let stems=[n];
  const suffixes=['иями','ями','ами','ого','ему','ыми','ими','иях','иях','ями','ами','ьями','ьев','ами','ями','ов','ев','ей','ой','ий','ый','ая','яя','ое','ее','ые','ие','ия','ья','а','я','ы','и','о','е','ь','й'];
  for(const suf of suffixes)if(n.endsWith(suf)&&n.length>suf.length+2)stems.push(n.slice(0,-suf.length));
  if(n.endsWith('ец'))stems.push(n.slice(0,-2));
  if(n.endsWith('ок'))stems.push(n.slice(0,-2));
  out.push(...stems);
 }
 return [...new Set(out.filter(x=>x.length>=2))];
}
function classifyOrder(answer,t){const tokens=(String(answer).toLocaleLowerCase('ru-RU').match(/[а-яёa-z-]+/giu)||[]).map(norm);const roles=[['S',t.subject,'subject'],['O',t.object,'object'],['V',t.verb,'verb']];const candidates=roles.map(([role,lemma,type])=>({role,lemma,positions:tokens.map((tok,i)=>roleVariants(lemma,type).some(v=>tok===v||tok.startsWith(v)&&v.length>=3)?i:-1).filter(i=>i>=0)}));
 if(candidates.some(c=>!c.positions.length))return {order:'нестандартное',confidence:'низкая',review:true};
 let best=null;for(const s of candidates[0].positions)for(const o of candidates[1].positions)for(const v of candidates[2].positions){if(new Set([s,o,v]).size!==3)continue;const score=s+o+v;if(!best||score<best.score)best={s,o,v,score};}
 if(!best)return {order:'нестандартное',confidence:'низкая',review:true};
 const order=[['S',best.s],['O',best.o],['V',best.v]].sort((a,b)=>a[1]-b[1]).map(x=>x[0]).join('');
 const supported=['SOV','SVO','OVS'];return {order:supported.includes(order)?order:'другой порядок',confidence:candidates.some(c=>c.positions.length>1)?'средняя':'высокая',review:candidates.some(c=>c.positions.length>1)||!supported.includes(order)};
}
function renderSave(){stage='save';setProgress(96);panel(`<h1>Эксперимент завершён</h1><p>Вы ответили на все ${completedTrials.length} заданий.</p><p>Нажмите кнопку ниже, чтобы сохранить ответы. Не закрывайте страницу, пока не появится подтверждение.</p><div class="buttons"><button id="saveButton" class="btn">Сохранить ответы</button></div><p class="small">Сохраняются введённые ответы.</p>`);document.getElementById('saveButton').addEventListener('click',saveResults);}
function widePayload(){const payload={...participant,...questionnaire,group,assigned_list:assignedList,experiment_started_at:new Date(Date.now()-(performance.now()-(experimentStart||performance.now()))).toISOString(),experiment_duration_ms:Math.round(performance.now()-(experimentStart||performance.now())),submitted_at:new Date().toISOString(),n_trials:completedTrials.length};completedTrials.forEach((t,i)=>{const n=String(i+1).padStart(2,'0');payload[`trial_${n}_stimulus_id`]=t.id;payload[`trial_${n}_condition`]=t.condition;payload[`trial_${n}_context`]=t.context;payload[`trial_${n}_words_shown`]=t.display_words;payload[`trial_${n}_answer`]=t.answer;payload[`trial_${n}_word_order`]=t.order;payload[`trial_${n}_order_confidence`]=t.order_confidence;payload[`trial_${n}_manual_review`]=t.needs_manual_review?'yes':'no';payload[`trial_${n}_rt_ms`]=t.rt_ms;});return payload;}
async function saveResults(){
 if(submitInProgress)return;
 submitInProgress=true;
 const b=document.getElementById('saveButton');
 b.disabled=true;b.textContent='Сохранение…';
 if(!APPS_SCRIPT_URL.startsWith('https://script.google.com/macros/s/')){
  panel(`<h1>Почти готово</h1><p>Интерфейс собрал ответы, но адрес таблицы ещё не настроен.</p><p>Владелец эксперимента должен вставить URL развёрнутого Google Apps Script в файл <code>app.js</code>. После этого пройдите тестовый запуск.</p><button class="btn" id="retry">Вернуться</button>`);
  document.getElementById('retry').addEventListener('click',renderSave);submitInProgress=false;return;
 }
 const payload={group,participant:widePayload(),trials:completedTrials};
 const frame=document.getElementById('saveFrame');
 let saveTimeout;
 const onMessage=(event)=>{
  if(!event.data||event.data.type!=='word-order-save')return;
  clearTimeout(saveTimeout);
  window.removeEventListener('message',onMessage);
  if(event.data.ok){
   panel(`<div class="success"><div class="check">✓</div><h1>Ответы сохранены!</h1><p>Большое спасибо за участие в эксперименте!</p><p class="small">Ваш код участника: <strong>${escapeHtml(participant.participant_code)}</strong></p><p class="small">Если возникнут вопросы, напишите: <a href="mailto:${EMAIL}">${EMAIL}</a></p></div>`);setProgress(100);
  }else{
   panel(`<h1>Не удалось сохранить ответы</h1><p>Сервер вернул ошибку: ${escapeHtml(event.data.message||'неизвестная ошибка')}.</p><p>Пожалуйста, сообщите исследователю: <a href="mailto:${EMAIL}">${EMAIL}</a>.</p><button class="btn" id="retry">Попробовать ещё раз</button>`);document.getElementById('retry').addEventListener('click',renderSave);submitInProgress=false;
  }
 };
 window.addEventListener('message',onMessage);
 const form=document.createElement('form');form.method='POST';form.action=APPS_SCRIPT_URL;form.target='saveFrame';form.style.display='none';
 const input=document.createElement('input');input.type='hidden';input.name='payload';input.value=JSON.stringify(payload);form.appendChild(input);document.body.appendChild(form);
 form.submit();setTimeout(()=>form.remove(),2000);
 // If the server does not respond, allow a retry rather than claiming success.
 saveTimeout=setTimeout(()=>{if(submitInProgress){window.removeEventListener('message',onMessage);panel(`<h1>Не удалось подтвердить сохранение</h1><p>Ответы могли не сохраниться. Проверьте соединение и попробуйте ещё раз.</p><button class="btn" id="retry">Попробовать ещё раз</button>`);document.getElementById('retry').addEventListener('click',renderSave);submitInProgress=false;}},15000);
}
renderConsent();
