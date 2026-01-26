<?php

class Book_Buddy_Activator {

    public static function activate() {
        global $wpdb;
        $meeting_table_name = $wpdb->prefix . 'book_buddy_meetings';
        $availability_table_name = $wpdb->prefix . 'book_buddy_availability';
        $admin_settings_table_name = $wpdb->prefix . 'book_buddy_admin_settings';

        $charset_collate = $wpdb->get_charset_collate();

        $sql = "CREATE TABLE if not exists $meeting_table_name (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            title varchar(255) NOT NULL,
            description text,
            host varchar(255),
            meeting_date date,
            meeting_start_time varchar(20),
            duration int,
            meeting_link varchar(255),
            google_event_id varchar(255),
            meeting_type varchar(50),
            timezone varchar(100),
            location varchar(255),
            phone varchar(50),
            admin_phone varchar(50),
            client_phone varchar(50),
            created_by mediumint(9),
            created_at datetime DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY  (id)
        ) $charset_collate;";

        $availability_sql = "CREATE TABLE if not exists $availability_table_name (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            user_id mediumint(9) NOT NULL,
            day varchar(20),
            start_time varchar(20),
            end_time varchar(20),
            PRIMARY KEY  (id)
        ) $charset_collate;";

        $admin_settings_sql = "CREATE TABLE if not exists $admin_settings_table_name (
            id mediumint(9) NOT NULL AUTO_INCREMENT,
            user_id mediumint(9) NOT NULL,
            admin_phone varchar(50),
            admin_email varchar(255),
            PRIMARY KEY  (id)
        ) $charset_collate;";

        require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
        dbDelta($sql);
        dbDelta($availability_sql);
        dbDelta($admin_settings_sql);

        // Flush rewrite rules
        add_rewrite_rule('^book-buddy/view/([0-9]+)/?', 'index.php?book_buddy_meeting_id=$matches[1]', 'top');
        flush_rewrite_rules();
    }

    public static function check_updates() {
        if (!get_option('book_buddy_db_version_1_0_1')) {
            self::activate();
            update_option('book_buddy_db_version_1_0_1', true);
        }
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_meetings';
        $column_exists = $wpdb->get_results($wpdb->prepare("SHOW COLUMNS FROM $table_name LIKE %s", 'created_by'));
        if (empty($column_exists)) {
            $wpdb->query("ALTER TABLE $table_name ADD COLUMN created_by mediumint(9)");
        }
        $google_event_column_exists = $wpdb->get_results($wpdb->prepare("SHOW COLUMNS FROM $table_name LIKE %s", 'google_event_id'));
        if (empty($google_event_column_exists)) {
            $wpdb->query("ALTER TABLE $table_name ADD COLUMN google_event_id varchar(255)");
        }
    }
}
