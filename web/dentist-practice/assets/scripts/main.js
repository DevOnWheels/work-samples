import { highlightToday } from './opening-hours.js';
import { closeMenuOnLinkClick } from './navigation.js';

const openingHours = document.querySelector('#opening-hours');
const mainMenu = document.querySelector('#main-menu');

if (openingHours) {
    highlightToday(openingHours);
}

if (mainMenu) {
    closeMenuOnLinkClick(mainMenu);
}
