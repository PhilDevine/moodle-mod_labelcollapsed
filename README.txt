Label Collapsed v5.0-r11
=======================

Installation
------------
Extract the labelcollapsed directory into mod/ and visit Site administration > Notifications to install or upgrade. Purge Moodle caches after upgrading.

Compatibility
-------------
Declared support: Moodle 4.5.15 to 5.3.

Changes in this release
-----------------------
- Inline expandable content in the Moodle App using native HTML disclosure.
- Mobile CSS delivered through the existing mobile initialisation web service, without a separate stylesheet request.
- Reduced horizontal spacing between the section badge and heading.
- Browser heading typography continues to use the Moodle theme.

Mobile testing
--------------
The development build was tested by the maintainer on iPhone and in the browser App emulator using local Moodle. No additional CSS-specific CORS rule was needed in the emulator after clearing its stored data. Production HTTPS and Android testing remain outstanding. If an older mobile layout persists after upgrading, clear the App cache or reconnect to the site.
