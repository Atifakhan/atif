const themeOptions = [...document.querySelectorAll('[data-theme-choice]')];
const themeSwitch = document.querySelector('.theme-switch');
function syncTheme(theme, persist = false) {
  const mode = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = mode;
  for (const button of themeOptions) button.setAttribute('aria-pressed', String(button.dataset.themeChoice === mode));
  document.querySelector('meta[name="theme-color"]').content = mode === 'dark' ? '#111720' : '#f7f8fa';
  if (persist) try { localStorage.setItem('atif-portfolio-theme', mode); } catch {}
}
syncTheme(document.documentElement.dataset.theme);
themeSwitch.hidden = false;
for (const button of themeOptions) button.addEventListener('click', () => syncTheme(button.dataset.themeChoice, true));

const projectTrack = document.querySelector('#project-track');
const slides = [...projectTrack.querySelectorAll('.project')];
const prevProject = document.querySelector('#project-prev');
const nextProject = document.querySelector('#project-next');
const projectStatus = document.querySelector('#project-status');
document.querySelector('.project-controls').hidden = false;
let activeProject = 0;
function getProjectOffset(slide) {
  return slide.offsetLeft - slides[0].offsetLeft;
}
function updateProjectState() {
  activeProject = slides.reduce((nearest, slide, index) => Math.abs(projectTrack.scrollLeft - getProjectOffset(slide)) < Math.abs(projectTrack.scrollLeft - getProjectOffset(slides[nearest])) ? index : nearest, 0);
  prevProject.disabled = activeProject === 0;
  nextProject.disabled = activeProject === slides.length - 1;
  projectStatus.textContent = `${activeProject + 1} / ${slides.length}`;
}
function navigateProject(index) {
  const target = Math.max(0, Math.min(slides.length - 1, index));
  projectTrack.scrollTo({left: getProjectOffset(slides[target]),behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
prevProject.addEventListener('click', () => navigateProject(activeProject - 1));
nextProject.addEventListener('click', () => navigateProject(activeProject + 1));
projectTrack.addEventListener('scroll', updateProjectState, {passive:true});
projectTrack.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    navigateProject(activeProject + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
updateProjectState();

const canonicalUrl = 'https://atifakhan.github.io/atif/';
const profileEmail = 'atifat45@gmail.com';
const profilePhone = '923149881406';
const tools = document.querySelector('.directory-tools');
const search = document.querySelector('#profile-search');
const buttons = document.querySelectorAll('[data-filter]');
const groups = document.querySelectorAll('.directory-group');
let category = 'all';
function filterProfiles() {
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const group of groups) {
    let visible = 0;
    for (const link of group.querySelectorAll('.profile-link')) {
      const matches = (category === 'all' || group.dataset.category === category) && link.textContent.toLowerCase().includes(query);
      link.hidden = !matches;
      if (matches) visible++;
    }
    count += visible;
    group.hidden = visible === 0;
  }
  document.querySelector('#directory-empty').hidden = count !== 0;
}
tools.hidden = false;
search.addEventListener('input', filterProfiles);
for (const button of buttons) button.addEventListener('click', () => {
  category = button.dataset.filter;
  for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
  filterProfiles();
});
for (const button of document.querySelectorAll('[data-open]')) {
  button.addEventListener('click', () => document.getElementById(button.dataset.open).showModal());
}
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => button.closest('dialog').close());
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => { if (event.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  }});
}
const shareFeedback = document.querySelector('#share-feedback');
document.querySelector('#copy-link').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(canonicalUrl);
    shareFeedback.textContent = 'Profile link copied.';
  } catch {
    const input = document.querySelector('#share-url');
    input.select();
    shareFeedback.textContent = 'Select and copy the highlighted URL.';
  }
});
if (navigator.share) {
  const shareButton = document.querySelector('#native-share');
  shareButton.hidden = false;
  shareButton.addEventListener('click', async () => {
    try { await navigator.share({title:'Muhammad Atif — Network & Infrastructure Engineer',url:canonicalUrl}); }
    catch (error) { if (error.name !== 'AbortError') shareFeedback.textContent = 'You can copy the link instead.'; }
  });
}
const form = document.querySelector('#contact-form');
const feedback = document.querySelector('#form-feedback');
const submit = document.querySelector('#send-message');
const apiUrl = import.meta.env?.VITE_CONTACT_API_URL;
const values = () => Object.fromEntries([...new FormData(form)].map(([key,value]) => [key, String(value).trim()]));
const messageBody = data => `Hello Muhammad,\n\n${data.message}\n\nName: ${data.name}\nReply email: ${data.email}`;
if (!apiUrl) { submit.textContent = 'Open email app'; feedback.textContent = 'Your email app will open with the enquiry ready to send.'; }
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const data = values();
  if (data.website) return;
  if (!apiUrl) {
    location.href = `mailto:${profileEmail}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(messageBody(data))}`;
    feedback.textContent = 'Complete your enquiry in your email app. If it does not open, use WhatsApp or email directly.';
    return;
  }
  submit.disabled = true;
  feedback.textContent = 'Sending…';
  try {
    const response = await fetch(apiUrl, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    if (!response.ok) throw new Error('Message relay failed.');
    feedback.textContent = 'Your message was submitted.';
    form.reset();
  } catch {
    feedback.textContent = 'Could not submit your enquiry. Please try again or use WhatsApp or direct email.';
  } finally { submit.disabled = false; }
});
document.querySelector('#send-whatsapp').addEventListener('click', () => {
  const data = values();
  const text = data.message ? messageBody(data) : 'Hi Muhammad Atif, I would like to discuss a project with you.';
  window.open(`https://wa.me/${profilePhone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
});

