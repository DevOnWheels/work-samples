import { describe, expect, it, vi } from 'vitest';
import { closeMenuOnLinkClick } from './navigation.js';

/**
 * Creates a stand-in for the menu element.
 * Vitest runs without a browser DOM here, and jsdom would not know the Popover API anyway,
 * so the test only provides what closeMenuOnLinkClick uses: addEventListener, matches and hidePopover.
 */
function createMenu({ open }) {
    let clickHandler;

    return {
        addEventListener: (type, handler) => {
            if (type === 'click') {
                clickHandler = handler;
            }
        },
        matches: (selector) => selector === ':popover-open' && open,
        hidePopover: vi.fn(),
        click: (target) => clickHandler({ target }),
    };
}

/**
 * Creates a stand-in for the clicked element.
 * closest('a') returns an object for a link (or an element inside a link) and null otherwise.
 */
function createTarget({ insideLink }) {
    return {
        closest: (selector) => (selector === 'a' && insideLink ? {} : null),
    };
}

describe('closeMenuOnLinkClick', () => {
    it('closes the open menu when a link is clicked', () => {
        const menu = createMenu({ open: true });
        closeMenuOnLinkClick(menu);

        menu.click(createTarget({ insideLink: true }));

        expect(menu.hidePopover).toHaveBeenCalledOnce();
    });

    it('keeps the menu open when something other than a link is clicked', () => {
        const menu = createMenu({ open: true });
        closeMenuOnLinkClick(menu);

        menu.click(createTarget({ insideLink: false }));

        expect(menu.hidePopover).not.toHaveBeenCalled();
    });

    it('does nothing when the menu is not open as a popover (desktop view)', () => {
        const menu = createMenu({ open: false });
        closeMenuOnLinkClick(menu);

        menu.click(createTarget({ insideLink: true }));

        expect(menu.hidePopover).not.toHaveBeenCalled();
    });
});
