export function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

export const APP_SECTION_IDS = ['visuals', 'features', 'faq', 'contact']
