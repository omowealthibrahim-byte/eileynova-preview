(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cleanup = () => {};
  function mount() {
    cleanup();
    const hero = document.querySelector('.studio-hero, .rains-hero, .opening-campaign');
    if (!hero) return;
    const original = hero.querySelector('.studio-campaign') || hero.querySelector(':scope > img');
    const studio = original.classList.contains('studio-campaign');
    const slides = [original];
    const choices = [[14153166,12604594,'Bikinis','sol'],[12604594,8759814,'Beachwear','coast'],[7445143,14153166,'Sleepwear','sunday']];
    original.classList.add('hero-frame','is-current');
    for (const [first,second,label] of choices.slice(1)) {
      const frame = original.cloneNode(true);
      frame.classList.remove('is-current');
      const images = studio ? [...frame.querySelectorAll('img')] : [frame];
      images.forEach((img,i) => { img.src = `https://images.pexels.com/photos/${i ? second : first}/pexels-photo-${i ? second : first}.jpeg?auto=compress&cs=tinysrgb&w=1800`; img.alt = `Illustrative ${label.toLowerCase()} campaign, not actual merchandise`; img.removeAttribute('fetchpriority'); });
      hero.insertBefore(frame,original.nextSibling);
      slides.push(frame);
    }
    hero.querySelector('.campaign-pagination')?.remove();
    const controls = document.createElement('div');
    controls.className = 'hero-motion-controls';
    controls.setAttribute('role','group');
    controls.setAttribute('aria-label','Homepage slideshow');
    controls.innerHTML = choices.map((c,i)=>`<button type="button" data-hero-slide="${i}" aria-label="Show ${c[2].toLowerCase()} image" aria-pressed="${i===0}">${i+1}</button>`).join('') + '<button type="button" class="hero-pause">Pause</button>';
    hero.append(controls);
    let current = 0, paused = reduced.matches, busy = false, stopped = false;
    const pause = controls.querySelector('.hero-pause');
    function sync() { pause.textContent = paused ? 'Play' : 'Pause'; pause.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow'); hero.classList.toggle('motion-paused',paused || document.hidden); }
    async function show(index) {
      if (busy || index===current) return;
      busy = true;
      const frame = slides[index];
      try { await Promise.all((studio?[...frame.querySelectorAll('img')]:[frame]).map(img=>img.decode())); }
      catch { busy=false; return; }
      if(stopped) return;
      slides[current].classList.remove('is-current');
      frame.classList.add('is-current');
      current=index;
      const heading=hero.querySelector(".rains-copy h1");if(heading)heading.textContent=choices[index][2];
      controls.querySelectorAll('[data-hero-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      const look = hero.querySelector('.studio-shop-look');
      if(look) { const p=products.find(p=>p.id===choices[index][3]);look.dataset.product=p.id;look.querySelector('img').src=photo(p.image,200);look.querySelector('strong').textContent=p.name;look.querySelector('small').textContent=money(p.price)+' · Sample price'; }
      busy=false;
    }
    controls.addEventListener('click',e=>{const button=e.target.closest('[data-hero-slide]');if(button){paused=true;sync();show(Number(button.dataset.heroSlide));}else if(e.target.closest('.hero-pause')){paused=!paused;sync();}});
    const timer=setInterval(()=>{if(!paused&&!document.hidden&&!(hero.contains(document.activeElement)&&!controls.contains(document.activeElement))&&!document.querySelector('dialog[open]'))show((current+1)%slides.length);},7000);
    const preference=()=>{paused=reduced.matches;sync();};
    reduced.addEventListener('change',preference);
    document.addEventListener('visibilitychange',sync);
    sync();
    cleanup=()=>{stopped=true;clearInterval(timer);reduced.removeEventListener('change',preference);document.removeEventListener('visibilitychange',sync);};
  }
  window.addEventListener('hashchange',mount);
  mount();
})();
