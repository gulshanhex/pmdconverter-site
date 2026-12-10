import { bindFilePicker } from './file-picker.js';
import { bindPassword } from './password.js';
import { bindPageSelection } from './page-selection.js';
import { bindSettings } from './presets.js';
import { bindPreviewControls } from './preview.js';
import { bindBatchExport } from './batch-export.js';
import { bindDownloads } from './results.js';
import { bindTemplateFilters } from './template-grid.js';
import { setupAccordion } from './faq-controls.js';
import { setupFloatingInfoPopovers } from './help-popover.js';
import { invalidateOpen } from './documents.js';

export function initConverterPage(openFiles) {
  bindFilePicker(openFiles);
  bindPassword(invalidateOpen);
  bindPageSelection();
  bindSettings();
  bindPreviewControls();
  bindBatchExport();
  bindDownloads();
  bindTemplateFilters();
  setupAccordion();
  setupFloatingInfoPopovers();
}
