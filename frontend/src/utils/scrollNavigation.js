/**
 * Smooth-scrolls to a HomePage section without altering HashRouter's route hash.
 */
export function scrollToHomeSection(sectionId, navigate, pathname) {
  if (pathname === '/') {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return;
  }
  navigate('/', { state: { scrollTo: sectionId } });
}
