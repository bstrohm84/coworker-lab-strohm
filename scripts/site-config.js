export const siteConfig = Object.freeze({
  productionAgeGate: true,
  correctionEndpoint: '',
  exitURL: 'https://www.responsibility.org/',
});

export function isPreview(host = window.location.hostname) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(host) || host.endsWith('.aem.page');
}
