import { INFO_TOPICS, qaHtml } from './help-topics.js';
import { getTemplateHelpEntry } from './template-help.js';

export function getInfoEntry(key) {
  if (!key) return null;
  if (key.startsWith("tpl:")) {
    return getTemplateHelpEntry(key.slice(4));
  }
  const topic = INFO_TOPICS[key];
  return topic ? { title: topic.title, html: qaHtml(topic.qa) } : null;
}
