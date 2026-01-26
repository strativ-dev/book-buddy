<?php

class Book_Buddy_Admin
{
    public function init()
    {
        add_action('admin_menu', array($this, 'add_menu'));
        add_action('admin_enqueue_scripts', array($this, 'enqueue_scripts'));
    }

    public function add_menu()
    {
        add_menu_page(
            'Book Buddy',
            'Book Buddy',
            'manage_options',
            'book-buddy',
            array($this, 'render_page'),
            'dashicons-calendar-alt',
            20
        );
    }


    public function render_page()
    { ?>
        <div class="wrap">
            <div id="book-buddy-admin"></div>
        </div>
<?php
    }

    public function enqueue_scripts()
    {
        $plugin_root_url = plugin_dir_url(dirname(__FILE__)); // Gets URL of parent directory (root of plugin)
        $plugin_root_path = dirname(dirname(__FILE__)); // Gets path of parent directory

        wp_enqueue_style('book-buddy-tailwind-style', $plugin_root_url . 'src/css/output.css', [], filemtime($plugin_root_path . '/src/css/output.css'));

        // Enqueue admin script
        wp_enqueue_script('book-buddy-admin-script', $plugin_root_url . 'spa/build/admin.js', [], filemtime($plugin_root_path . '/spa/build/admin.js'), true);

        $client_id = '';
        if (defined('BOOK_BUDDY_GOOGLE_CLIENT_ID')) {
            $client_id = BOOK_BUDDY_GOOGLE_CLIENT_ID;
        } else {
            $client_id = get_option('book_buddy_google_client_id', '');
        }
        wp_localize_script('book-buddy-admin-script', 'BOOK_BUDDY_CONFIG', [
            'googleClientId' => $client_id,
            'apiRoot' => esc_url_raw(rest_url('book-buddy/v1')),
            'nonce' => wp_create_nonce('wp_rest'),
            'siteUrl' => site_url(),
        ]);
    }
}
