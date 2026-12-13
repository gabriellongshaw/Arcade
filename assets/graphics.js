import { initGraphics } from './js/core/graphics.js';
import { mountBlurSetting } from './js/components/blur-setting.js';

initGraphics();

const group = document.getElementById('graphics-group');
if (group) mountBlurSetting(group, 'Blur effects');