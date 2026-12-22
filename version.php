<?php
defined('MOODLE_INTERNAL') || die();

$plugin->release   = 'v5.1.0 (2026-12-22)';
$plugin->maturity  = MATURITY_STABLE;
$plugin->version   = 2026122205;
$plugin->requires  = 2024100715; // Moodle 4.5.15 minimum.
$plugin->supported = [405, 503]; // Moodle 4.5 to 5.3 inclusive.
$plugin->incompatible = 504; // Block Moodle 5.4 and later.
$plugin->cron      = 0;
$plugin->component = 'mod_labelcollapsed';
