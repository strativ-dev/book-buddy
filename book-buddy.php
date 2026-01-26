<?php

/**
 * Plugin Name: Book Buddy
 * Plugin URI: https://github.com/bishal/book-buddy
 * Description: A plugin to help you book appointments with your clients.
 * Version: 1.0.0
 * Author: Bishal
 * Text Domain: book-buddy
 * Author URI: https://devbishal.netlify.app
 * License: GPL2
 */

// If this file is called directly, abort.
if (!defined('WPINC')) {
    die;
}

// Define the Google Client ID in wp-config.php to keep it secure
if ( ! defined( 'BOOK_BUDDY_GOOGLE_CLIENT_ID' ) ) {
    define( 'BOOK_BUDDY_GOOGLE_CLIENT_ID', '' );
}

// Require Activator
require_once plugin_dir_path(__FILE__) . 'includes/class-book-buddy-activator.php';

// Register Activation Hook
register_activation_hook(__FILE__, array('Book_Buddy_Activator', 'activate'));

// Check for updates on admin_init
add_action('admin_init', array('Book_Buddy_Activator', 'check_updates'));

// Require Main Class
require_once plugin_dir_path(__FILE__) . 'includes/class-book-buddy.php';

// Initialize Plugin
function run_book_buddy()
{
    new Book_Buddy();
}
run_book_buddy();
