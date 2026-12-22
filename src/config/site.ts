/** Personal links and addresses. An empty string hides the link everywhere. */
export const SITE_ORIGIN = 'https://ergunsu.com'

export const PERSON = {
  name: 'Turan Hürkan Ergünsu',
  email: 'hurkan.ergunsu@gmail.com',
  supportEmail: 'ergunsu.apps@gmail.com',
  links: {
    x: 'https://x.com/hurkanergunsu',
    github: 'https://github.com/HurkanErgunsu',
    linkedin: 'https://de.linkedin.com/in/turan-h%C3%BCrkan-erg%C3%BCnsu-8b293a252',
    instagram: 'https://www.instagram.com/hurkanergunsu/',
    appStore: 'https://apps.apple.com/us/developer/turan-hurkan-ergunsu/id1842106410',
  },
}

/** [label, address] of every public profile, for the contact section and the footer. */
export const PROFILES = [
  ['X', PERSON.links.x],
  ['GitHub', PERSON.links.github],
  ['LinkedIn', PERSON.links.linkedin],
  ['Instagram', PERSON.links.instagram],
  ['App Store', PERSON.links.appStore],
].filter(([, href]) => href)
