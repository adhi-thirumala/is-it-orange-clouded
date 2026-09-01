import { onMessage } from '../shared/api.js';
import { checkHost } from '../shared/detector.js';

onMessage(async (message) => {
  if (
    !message ||
    message.type !== 'check' ||
    typeof message.hostname !== 'string' ||
    !message.hostname
  ) {
    return { status: 'unknown', error: 'Malformed request.' };
  }
  return checkHost(message.hostname);
});