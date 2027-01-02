const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const topics = ['Nutrition','Exercise','Grooming','Behavior','Preventive care','Senior dogs'];
const guides = [
  [0,'What goes in the bowl?','Build a feeding log that includes the little extras, from training treats to dinner leftovers.','For one day, have everyone who feeds your dog write down the food name, portion and time. Include chew snacks and treats from walks. Take a photo of each package so you can bring exact details to your next appointment.','Put a shared note by the food bin. Give each person a space to initial after feeding.'],
  [1,'A walk led by the nose','Turn a familiar loop into a chance for your dog to explore at a different pace.','Choose a quiet stretch of your usual route. Keep the leash attached and let your dog pause to sniff in a clear spot away from traffic. Notice which places earn a second visit.','Mark the favorite stops on a map for your next dog walker. Leave extra time for pauses.'],
  [2,'A calmer brush routine','Set up a quiet grooming spot and learn which parts of brushing your dog welcomes.','Lay a towel on a steady surface near the brush. Let your dog approach and sniff it. Try one gentle stroke on the shoulder and pause. If your dog moves away, put the brush down for now.','Note the brush type and body areas your dog was comfortable with. Ask a groomer about coat-specific tools.'],
  [3,'Read the room at the door','Track the sounds and movements around a visitor’s arrival.','Write down the sequence from the first knock through the greeting. Include where your dog stood and what the visitor did. Watch an ordinary arrival without recreating a stressful event.','Let visitors know the household greeting routine in advance. Leave space for your dog to move away.'],
  [4,'Prepare for a vet visit','Collect dates, questions and observations before you leave for the clinic.','Gather current medication labels and previous records. List what changed, when you first saw it and how often it happens. Pick the most important question to ask first.','Before leaving the clinic, record follow-up dates and who to call with questions.'],
  [5,'A home tour for older dogs','See your home from the level of a dog moving between bed, bowl and door.','Follow a typical route and look for slippery turns, changes in floor height and tight corners. Note where your dog pauses. Share new changes in movement with your veterinarian.','Clear bags and shoes from the route and check that existing mats stay in place.'],
  [0,'Make a sitter’s meal card','Write down enough detail for a friend to serve a familiar meal in your absence.','Photograph the usual serving with the measuring scoop beside it. Add meal times, the food storage spot and any instructions from your vet. Include a contact number for questions.','Ask your sitter to walk through one meal with you before you leave.'],
  [1,'Pack the walking bag','Create a quick checklist for the person taking the next leash shift.','Lay out waste bags, a water bottle, a travel bowl and your usual leash. Check clips and seams before putting them by the door. Add a note about any route changes.','Restock the bag after the last outing of the day.'],
  [3,'Map a quiet retreat','Notice where your dog settles when the house gets busy.','Record the time and place of a few spontaneous naps. Look at nearby foot traffic, sound and light. Choose a familiar resting spot that everyone can leave undisturbed.','Show guests where your dog likes to rest and ask them to give that space a wide berth.'],
  [4,'Check your contact tags','Give the details on your dog’s collar and microchip record a quick review.','Read the tag in daylight and call the listed number from another phone to check it. Locate the microchip registry paperwork and confirm the registered address after a move.','Add a reminder to repeat the check whenever someone in your household changes numbers.']
];
let saved = [];
try { saved = JSON.parse(localStorage.getItem('aifloran-guides') || '[]').filter(Number.isInteger); } catch {}
const menu = $('#menu');
function toggleMenu(show) {
  menu.classList.toggle('open',show);
  $('#burger').setAttribute('aria-expanded',show);
}
$('#burger').onclick = () => toggleMenu(!menu.classList.contains('open'));
document.addEventListener('click',e => { if (!e.target.closest('#burger')) toggleMenu(false); });
document.addEventListener('keydown',e => { if (e.key === 'Escape') toggleMenu(false); });
$('.notice button').onclick = () => $('.notice').remove();

const tabs = all('[role=tab]');
if (tabs.length) {
  const panel = $('#panel');
  const first = panel.innerHTML;
  const slides = [
    first,
    ['Time for a','longer stroll?','Build a weekly walking schedule around the time you and your dog have together.','#planner','Plan your walks'],
    ['Small notes,','happy meals.','Keep track of meals and treats with a feeding log the whole household can share.','explore.html?guide=0','See the feeding guide']
  ];
  let slide = 0;
  function select(index) {
    slide = (index+3)%3;
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-selected',i===slide);
      tab.tabIndex = i===slide ? 0 : -1;
    });
    panel.innerHTML = first;
    if (slide) {
      const [lead,end,copy,url,label] = slides[slide];
      $('#panel h1').innerHTML = lead+'<br><em>'+end+'</em>';
      $('#panel p').textContent = copy;
      $('#panel a').href = url;
      $('#panel a').firstChild.textContent = label;
    }
    const pic = $('.portrait');
    pic.src = './_assets/'+['dog','exercise','nutrition'][slide]+'.svg';
    pic.alt = ['Happy golden retriever in a red floral bandana','Tennis ball','Dog food bowl'][slide];
    pic.classList.toggle('object',slide!==0);
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => select(i);
    tab.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      select(i+(e.key==='ArrowRight'?1:-1));
      tabs[slide].focus();
    };
  });
  $('.slider>button:first-child').onclick = () => select(slide-1);
  $('.slider>button:last-child').onclick = () => select(slide+1);
  select(0);
  const ranges = all('input[type=range]');
  function update() {
    ranges.forEach(r => r.previousElementSibling.value = r.value);
    const total = ranges[0].value*ranges[1].value*7;
    $('#sum').value = Math.floor(total/60)+' hr '+total%60+' min';
  }
  ranges.forEach(r => r.oninput = update);
  update();
}
const dialog = $('dialog');
const viewer = $('#viewer');
const params = new URLSearchParams(location.search);
const art = i => '<img alt="" src="./_assets/'+topics[i].split(' ')[0].toLowerCase()+'.svg">';
const matches = (entry,q) => [topics[entry[0]],...entry.slice(1)].join(' ').toLowerCase().includes(q.trim().toLowerCase());
$('.search').onclick = () => {
  viewer.innerHTML = '<h2>Search guides</h2><input type="search" aria-label="Search guides" placeholder="Try meals or walks"><div aria-live="polite"></div>';
  const input = $('#viewer input');
  input.oninput = () => {
    input.nextElementSibling.innerHTML = guides.map((entry,i) => matches(entry,input.value) ?
      '<a href="explore.html?guide='+i+'">'+entry[1]+' →</a>' : '').join('') || 'No matches. Try another word.';
  };
  input.oninput();
  dialog.showModal();
  input.focus();
};
function showGuide(i) {
  const [topic,title,intro,body,tip] = guides[i];
  viewer.innerHTML = art(topic)+'<b>'+topics[topic]+'</b><h2>'+title+'</h2><p>'+intro+'</p><p>'+body+'</p><h3>Try this</h3><p>'+tip+'</p><button class="cta"></button><small role="status"></small>';
  const button = $('#viewer button');
  const label = () => button.textContent = saved.includes(i) ? 'Remove from saved' : 'Save guide';
  label();
  button.onclick = () => {
    saved = saved.includes(i) ? saved.filter(n => n!==i) : [...saved,i];
    try { localStorage.setItem('aifloran-guides',JSON.stringify(saved)); }
    catch { $('#viewer small').textContent = 'Storage unavailable. Changes last on this page only.'; }
    label();
    if ($('#results')) render();
  };
  dialog.showModal();
  dialog.scrollTop = 0;
}
dialog.onclose = () => {
  if(params.has('guide')) {
    params.delete('guide');
    history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));
  }
};
function card(i) {
  const [topic,title,intro] = guides[i];
  return '<button class="card tone'+topic+'" data-id="'+i+'">'+art(topic)+'<b>'+topics[topic]+'</b><h3>'+title+'</h3>'+intro+'<span>Read guide →</span></button>';
}
document.addEventListener('click',e => {
  const item = e.target.closest('.card');
  if (!item) return;
  const i = Number(item.dataset.id);
  if ($('#results')) {
    params.set('guide',i);
    history.replaceState(null,'','?'+params);
  }
  showGuide(i);
});
if ($('#popular')) $('#popular').innerHTML = [0,1,2].map(card).join('');
let filter = params.has('saved') ? 6 : /^[0-5]$/.test(params.get('topic')) ? Number(params.get('topic')) : -1;
function render() {
  const found = guides.map((_,i)=>i).filter(i =>
    (filter===-1 || (filter===6 ? saved.includes(i) : guides[i][0]===filter)) && matches(guides[i],$('.library input').value));
  all('.filters button').forEach((b,i) => b.setAttribute('aria-pressed',i===filter+1));
  $('.library [role=status]').textContent = found.length ? found.length+(found.length===1?' guide':' guides') :
    filter===6 && !saved.length ? 'No saves yet. Open a guide and select Save guide.' : 'No matches. Try a different topic or search.';
  $('#results').innerHTML = found.map(card).join('');
}
if ($('#results')) {
  ['All guides',...topics,'Saved'].forEach((name,i) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => {
      filter = i-1;
      params.delete('topic');
      params.delete('saved');
      if (filter===6) params.set('saved','');
      else if (filter>=0) params.set('topic',filter);
      history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));
      render();
    };
    $('.filters').append(b);
  });
  $('.library input').oninput = render;
  render();
  if (/^[0-9]$/.test(params.get('guide'))) showGuide(Number(params.get('guide')));
}
