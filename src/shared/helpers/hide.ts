import _ from 'lodash';

const hiddenPart = '***';

export function hideEmailCharacters(email: string) {
  const [localPart, domainPart] = email.split('@');
  const visibleStart = localPart.slice(0, 3);
  const visibleEnd = localPart.slice(-3);
  const hiddenEmail = `${visibleStart}${hiddenPart}${visibleEnd}@${domainPart}`;
  return hiddenEmail;
}

export function hideIDCharacters(id: string) {
  const visibleStart = id.slice(0, 4);
  const visibleEnd = id.slice(-4);
  const hiddenID = `${visibleStart}${hiddenPart}${visibleEnd}`;

  return hiddenID;
}
