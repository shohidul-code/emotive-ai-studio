'use strict';
(() => {
  const one = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const header = one('header'), menu = one('#menu'), nav = all('nav a');
  const talk = one('.talk');
  function navState(open) {
    header.classList.toggle('menu-open',open);
    menu.setAttribute('aria-expanded',open);
    menu.setAttribute('aria-label',open ? 'Close navigation' : 'Open navigation');
  }
  menu.addEventListener('click', event => {
    const opening=menu.getAttribute('aria-expanded')==='false';
    navState(opening);
    if(opening && event.detail===0) nav[0].focus();
  });
  document.addEventListener('click', e => {
    if(!e.target.closest('#menu')) navState(false);
  });
  document.addEventListener('keydown', e => {
    if(e.key==='Escape' && header.classList.contains('menu-open')){navState(false);menu.focus()}
  });
  header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))navState(false)});
  const anchors = [...nav,talk];
  const sections = anchors.map(link=>one(link.hash));
  let active=-1;
  function scrollStatus(){
    header.classList.toggle('scrolled',window.scrollY>20);
    const index = (window.innerHeight+window.scrollY >= document.documentElement.scrollHeight-3)
        ? sections.length-1 : sections.reduce((k,el,i)=>el.getBoundingClientRect().top<=window.innerHeight*.32 ? i : k,0);
    if(index!==active){
      anchors.forEach((el,i)=>{if(index===i)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')});
      active=index;
    }
  }
  window.addEventListener('scroll',scrollStatus,{passive:true});
  window.addEventListener('resize',scrollStatus);
  scrollStatus();
  const cases={
    papergen:{
      name:'PaperGen',category:'Exam design',stack:'Next.js · TypeScript · Supabase',
      challenge:'Replacing one five-mark question can mean hunting through an answer key, renumbering questions and counting marks all over again.',
      work:'I built a question-bank workflow that replaces the question and its matching mark scheme together. The finished paper can be exported as a PDF or Word file.',
      note:'What I tested',evidence:'The unit tests check that a swap preserves the total marks and updates the marking guidance. The online Studio requires sign-in.',
      repo:'shohidul-code/PaperGen',url:'https://papergen-lac.vercel.app/',action:'Visit PaperGen'
    },
    papertrail:{
      name:'Papertrail', category:'Document Q&A',stack:'Python · FastAPI · LangChain · FAISS',
      challenge:'A fluent answer is hard to trust when the evidence is buried somewhere in a long PDF.',
      work:'I worked on the retrieval pipeline. It splits the PDF into passages, searches for the most relevant text and streams an answer with page citations.',
      note:'What the reader can check',evidence:'Each citation opens the source passage. A reader can compare the answer to the original text and ask a follow-up in the same conversation.',
      repo:'Abu-Sarfaraz/RAG-Based-Pdf-to-query-using-FastAPI-and-LangChain'
    },
    porikkhon:{
      name:'Porikkhon', category:'Exam practice',stack:'Next.js · TypeScript · Supabase · PostgreSQL',
      challenge:'A score tells a student how the last exam went. A breakdown of mistakes helps them decide what to practise tomorrow.',
      work:'As co-founder and backend developer, I work on timed exams, grading and progress tracking for learners in Bangladesh.',
      note:'Behind the timer',evidence:'The database stores deadlines and grades submitted responses. Learners see answers and explanations during review, along with subject accuracy and recent progress.',
      repo:'shohidul-code/porikkhon',url:'https://porikkhon-two.vercel.app/',action:'Visit Porikkhon'
    },
    netdesk:{
      name:'NetDesk', category:'Bangla AI prototype',stack:'Python · FastAPI · PostgreSQL · pgvector',
      challenge:'A customer asks in Bangla why their internet is down. Can an assistant tell the difference between a known outage and a problem it has no evidence for?',
      work:'I built a local support prototype for small internet providers. It uses account records and a searchable collection of help articles to handle billing and outage questions.',
      note:'What the evaluation revealed',evidence:'In 20 synthetic cases, it chose the right tool in all four tool tests, but handled only two of four unanswerable questions correctly. A permissions test also failed. I documented these limits and kept it a prototype.',
      repo:'shohidul-code/NetDesk',url:'https://github.com/shohidul-code/NetDesk/blob/main/docs/EVAL_RESULTS_v1.md',action:'Read evaluation'
    }
  };
  const dialog=one('dialog'),content=one('#case');
  let last=null;
  const closeButton=one('.close');
  const workflow=one('#workflow');
  workflow.addEventListener('click',()=>{
    last=workflow;
    closeButton.setAttribute('aria-label','Close example');
    content.replaceChildren(one('#demo-content').content.cloneNode(true));
    let done=false;
    const resolve=one('#resolve'),bill=one('#bill-state');
    resolve.addEventListener('click',()=>{
      done=!done;
      bill.textContent=done?'Resolved':'Open';
      bill.classList.toggle('done',done);
      resolve.textContent=done?'Reset example':'Resolve billing question';
      one('.outcome').textContent=done?
        'Billing is resolved. The outage stays in the follow-up queue, and the agent can still see both conversations.':
        'Both inquiries are open under the same customer profile.';
    });
    dialog.showModal();
    dialog.scrollTop=0;
  });
  for(const article of all('.project')){
    article.addEventListener('click',e=>{
      closeButton.setAttribute('aria-label','Close project');
      const project=cases[article.dataset.project];
      last=e.target.closest('button')||article.querySelector('h3 button');
      content.innerHTML='<p class="label micro">'+project.category+'</p><h2 id="case-title">'+project.name+'</h2><p class="stack">'+project.stack+'</p><p>'+project.challenge+'</p><h4>My contribution</h4><p>'+project.work+'</p><h4>'+project.note+'</h4><p>'+project.evidence+'</p><div class="actions"><a class="btn primary" target="_blank" rel="noopener noreferrer" href="https://github.com/'+project.repo+'"><svg><use href="#github"/></svg>View code</a>'+(project.url?'<a class="btn" target="_blank" rel="noopener noreferrer" href="'+project.url+'">'+project.action+'</a>':'')+'</div>';
      dialog.showModal();
      dialog.scrollTop=0;
    });
    const art=article.querySelector('.art');
    article.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||document.documentElement.classList.contains('still'))return;
      const r=article.getBoundingClientRect();
      art.style.setProperty('--rx',(0.5-(e.clientY-r.top)/r.height)*9+'deg');
      art.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*11+'deg');
    });
    article.addEventListener('pointerleave',()=>{art.style.removeProperty('--rx');art.style.removeProperty('--ry')});
  }
  one('.close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
  });
  dialog.addEventListener('close',()=>last?.focus({preventScroll:true}));
  for(const a of all('a[href^="https:"]')){a.target='_blank';a.rel='noopener noreferrer'}
  const notice=one('.notice');
  let timeout;
  one('.copy').addEventListener('click',async()=>{
    const a=one('.email a');
    let success=false;
    try{await navigator.clipboard.writeText(a.textContent);success=true}
    catch{
      const range=document.createRange(),sel=window.getSelection();
      range.selectNodeContents(a);sel.removeAllRanges();sel.addRange(range);
      try{success=document.execCommand('copy')}catch{}
      if(success)sel.removeAllRanges();
    }
    notice.textContent=success?'Email copied':'Email selected. Use Copy.';
    clearTimeout(timeout);timeout=setTimeout(()=>notice.textContent='',2800);
  });
})();
