/**
 * Closes the mobile menu popover when one of its links is clicked,
 * so the page scrolls to the section with the menu out of the way.
 */
export function closeMenuOnLinkClick(menu) {
    menu.addEventListener('click', (event) => {
        if (event.target.closest('a') && menu.matches(':popover-open')) {
            menu.hidePopover();
        }
    });
}
