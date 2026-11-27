import { highlightToday } from './opening-hours.js';

const openingHours = document.querySelector('#opening-hours');

if (openingHours) {
    highlightToday(openingHours);
}
