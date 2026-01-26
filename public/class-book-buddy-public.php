<?php

class Book_Buddy_Public
{
    public function init()
    {
        add_action('init', array($this, 'add_rewrite_rules'));
        add_filter('query_vars', array($this, 'add_query_vars'));
        add_action('template_redirect', array($this, 'template_redirect'));
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_shortcode('book_buddy_calendar', array($this, 'render_calendar_shortcode'));
    }

    public function render_calendar_shortcode($atts)
    {
        return '<div id="book-buddy-public-calendar"></div>';
    }

    public function add_rewrite_rules()
    {
        add_rewrite_rule('^book-buddy/view/([0-9]+)/?', 'index.php?book_buddy_meeting_id=$matches[1]', 'top');
    }

    public function add_query_vars($vars)
    {
        $vars[] = 'book_buddy_meeting_id';
        return $vars;
    }

    public function template_redirect()
    {
        $meeting_id = get_query_var('book_buddy_meeting_id');
        if ($meeting_id) {
            include dirname(dirname(__FILE__)) . '/public-view.php';
            exit;
        }
    }

    public function enqueue_scripts()
    {
        global $post;
        $has_shortcode = is_a($post, 'WP_Post') && has_shortcode($post->post_content, 'book_buddy_calendar');

        if (get_query_var('book_buddy_meeting_id') || $has_shortcode) {
            $plugin_root_url = plugin_dir_url(dirname(__FILE__));
            $plugin_root_path = dirname(dirname(__FILE__));

            wp_enqueue_style('book-buddy-tailwind-style', $plugin_root_url . 'src/css/output.css', [], filemtime($plugin_root_path . '/src/css/output.css'));

            wp_enqueue_script('book-buddy-public-script', $plugin_root_url . 'spa/build/public.js', [], filemtime($plugin_root_path . '/spa/build/public.js'), true);

            $client_id = '';
            if (defined('BOOK_BUDDY_GOOGLE_CLIENT_ID')) {
                $client_id = BOOK_BUDDY_GOOGLE_CLIENT_ID;
            } else {
                $client_id = get_option('book_buddy_google_client_id', '');
            }

            wp_localize_script('book-buddy-public-script', 'BOOK_BUDDY_CONFIG', [
                'googleClientId' => $client_id,
                'apiRoot' => esc_url_raw(rest_url('book-buddy/v1')),
                'nonce' => wp_create_nonce('wp_rest'),
                'meetingId' => get_query_var('book_buddy_meeting_id'),
                'isPublicView' => true,
                'siteUrl' => site_url(),
            ]);
        }
    }
}
