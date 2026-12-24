// Silent, viewport-aware tutorial loops. The poster and native controls work without JS.
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const clips = [...document.querySelectorAll<HTMLVideoElement>('[data-compatibility-loop]')];
if (clips.length && 'IntersectionObserver' in window) {
  const visible = new WeakMap<HTMLVideoElement, boolean>();
  const userPaused = new WeakSet<HTMLVideoElement>();
  const autoPaused = new WeakSet<HTMLVideoElement>();
  const pauseAutomatically = (video: HTMLVideoElement) => {
    if (!video.paused) { autoPaused.add(video); video.pause(); }
  };
  const update = (video: HTMLVideoElement) => {
    if (!visible.get(video) || document.hidden || motion.matches) {
      pauseAutomatically(video);
    } else if (!userPaused.has(video) && video.paused) {
      video.muted = true;
      void video.play().catch(() => { /* native controls remain available */ });
    }
  };
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const video = entry.target as HTMLVideoElement;
      visible.set(video, entry.isIntersecting && entry.intersectionRatio >= 0.4);
      update(video);
    }
  }, { threshold: [0, 0.4] });
  const language = document.documentElement.lang;
  const copy = language === 'hi' ? {play:'चलाएँ',pause:'रोकें',larger:'बड़ा स्क्रीनशॉट देखें'} :
    language.toLowerCase() === 'hi-latn' ? {play:'Chalao',pause:'Pause karo',larger:'Bada screenshot dekho'} :
    {play:'Play clip',pause:'Pause clip',larger:'View larger screenshot'};
  for (const [index, video] of clips.entries()) {
    video.id ||= 'compatibility-clip-' + (index + 1);
    const row = document.createElement('div');
    row.className = 'compatibility-controls';
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.setAttribute('aria-controls', video.id);
    const updateButton = () => { toggle.textContent = video.paused ? copy.play : copy.pause; };
    toggle.addEventListener('click', () => {
      if (video.paused) { userPaused.delete(video); void video.play().catch(() => {}); }
      else { userPaused.add(video); video.pause(); }
      updateButton();
    });
    const larger = document.createElement('a');
    larger.href = video.poster;
    larger.target = '_blank';
    larger.rel = 'noopener';
    larger.textContent = copy.larger;
    row.append(toggle, larger);
    video.after(row);
    // Keep captions in the recording unobstructed. Native controls remain if JS fails.
    video.controls = false;
    video.addEventListener('play', updateButton);
    video.addEventListener('pause', updateButton);
    updateButton();
    video.addEventListener('pause', () => {
      if (autoPaused.has(video)) { autoPaused.delete(video); return; }
      if (visible.get(video)) userPaused.add(video);
    });
    video.addEventListener('play', () => userPaused.delete(video));
    observer.observe(video);
  }
  const refresh = () => clips.forEach(update);
  document.addEventListener('visibilitychange', refresh);
  motion.addEventListener('change', refresh);
}
