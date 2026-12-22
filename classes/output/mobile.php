<?php
// This file is part of Moodle - http://moodle.org/
//
// Moodle is free software: you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// Moodle is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with Moodle.  If not, see <http://www.gnu.org/licenses/>.

namespace mod_labelcollapsed\output;

class mobile {

    /** Deliver mobile styles through the existing plugin initialisation web service. */
    public static function mobile_init($args = []): array {
        $css = file_get_contents(__DIR__ . '/../../mobile.css');
        $encoded = json_encode($css, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);
        $javascript = "(function() {
"
            . "var style = document.getElementById('labelcollapsed-mobile-style');
"
            . "if (!style) { style = document.createElement('style'); style.id = 'labelcollapsed-mobile-style'; "
            . "document.head.appendChild(style); }
"
            . "style.textContent = " . $encoded . ";
"
            . file_get_contents(__DIR__ . '/../../mobile_visibility.js')
            . "})();
({});";
        return ['javascript' => $javascript];
    }

    /** Render plain HTML directly in the app course page. */
    public static function mobile_course_view($args): array {
        global $PAGE;

        $cm = get_coursemodule_from_id('labelcollapsed', $args['cmid'], $args['courseid'], false, MUST_EXIST);
        $context = \context_module::instance($cm->id);
        \core_external\external_api::validate_context($context);
        $modinfo = get_fast_modinfo($cm->course);
        if (!$modinfo->get_cm($cm->id)->uservisible) {
            throw new \moodle_exception('activityiscurrentlyhidden');
        }
        $PAGE->set_context($context);
        $output = $PAGE->get_renderer('mod_labelcollapsed');
        $renderable = new content_view($cm->instance, $cm->id);
        $data = $renderable->export_for_template($output);
        // Only show the hidden status after the existing user visibility check.
        if (empty($cm->visible)) {
            $data->hiddenstatus = get_string('mobilehiddenstatus', 'mod_labelcollapsed');
        }
        $data->name = format_string($data->name, true, ['context' => $context]);
        foreach (['sectionbgcolor', 'sectioncolor'] as $field) {
            if (!preg_match('/^#[0-9a-fA-F]{6}$/D', (string)$data->$field)) {
                $data->$field = $field === 'sectionbgcolor' ? '#315b83' : '#ffffff';
            }
        }
        return [
            'templates' => [[
                'id' => 'main',
                'html' => $output->render_from_template('mod_labelcollapsed/mobile_view_page', $data),
            ]],
        ];
    }

    /** Retain the old endpoint for app clients with cached handlers. */
    public static function mobile_view($args): array {
        return self::mobile_course_view($args);
    }
}
