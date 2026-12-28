// Google handles validation, confirmation and errors inside its own frame.
// After navigation the next screen starts at the top, far above the submit
// button. Bring that screen into view without inferring submission success.
for (const frame of document.querySelectorAll('.enquiry-form iframe')) {
  let initialLoad = true;
  frame.addEventListener('load', () => {
    if (initialLoad) {
      initialLoad = false;
      return;
    }
    const bounds = frame.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
    frame.classList.add('has-navigated');
    if (bounds.top < 90) frame.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
}
