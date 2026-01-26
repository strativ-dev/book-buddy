<?php

class Book_Buddy_Api
{
    public function init()
    {
        add_action('rest_api_init', array($this, 'register_rest_routes'));
    }

    public function register_rest_routes()
    {
        register_rest_route('book-buddy/v1', '/get-meeting/(?P<id>\d+)', array(
            'methods' => 'GET',
            'callback' => array($this, 'book_buddy_get_single_meeting'),
            'permission_callback' => '__return_true'
        ));

        register_rest_route('book-buddy/v1', '/admin-users', array(
            'methods' => 'GET',
            'callback' => array($this, 'book_buddy_get_admin_users'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/get-current-user', array(
            'methods' => 'GET',
            'callback' => array($this, 'book_buddy_get_current_user'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/create-meeting', array(
            'methods' => 'POST',
            'callback' => array($this, 'book_buddy_admin_create_meeting'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/get-current-user-meeting-data', array(
            'methods' => 'GET',
            'callback' => array($this, 'book_buddy_get_current_user_meetings_callback'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/update-meeting', array(
            'methods' => 'POST',
            'callback' => array($this, 'book_buddy_admin_update_meeting'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/delete-meeting', array(
            'methods' => 'POST',
            'callback' => array($this, 'book_buddy_admin_delete_meeting'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/save-availability', array(
            'methods' => 'POST',
            'callback' => array($this, 'book_buddy_admin_save_availability'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/get-availability', array(
            'methods' => 'GET',
            'callback' => array($this, 'book_buddy_get_availability'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/save-admin-settings', array(
            'methods' => 'POST',
            'callback' => array($this, 'book_buddy_admin_save_settings'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/get-admin-settings', array(
            'methods' => 'GET',
            'callback' => array($this, 'book_buddy_get_admin_settings'),
            'permission_callback' => function () {
                return current_user_can('manage_options');
            }
        ));

        register_rest_route('book-buddy/v1', '/public/get-availability', array(
            'methods' => 'GET',
            'callback' => array($this, 'book_buddy_public_get_availability'),
            'permission_callback' => '__return_true'
        ));

        register_rest_route('book-buddy/v1', '/public/create-booking', array(
            'methods' => 'POST',
            'callback' => array($this, 'book_buddy_public_create_booking'),
            'permission_callback' => '__return_true'
        ));
    }

    public function book_buddy_admin_create_meeting($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_meetings';

        $params = $request->get_params();

        $data = array(
            'title' => sanitize_text_field($params['title'] ?? ''),
            'description' => sanitize_textarea_field($params['description'] ?? ''),
            'host' => sanitize_text_field($params['host'] ?? ''),
            'meeting_date' => sanitize_text_field($params['meeting_date'] ?? ''),
            'meeting_start_time' => sanitize_text_field($params['meeting_start_time'] ?? ''),
            'duration' => intval($params['meeting_duration'] ?? 0),
            'meeting_link' => esc_url_raw($params['meetingLink'] ?? ''),
            'google_event_id' => sanitize_text_field($params['google_event_id'] ?? ''),
            'meeting_type' => sanitize_text_field($params['meeting_type'] ?? ''),
            'timezone' => sanitize_text_field($params['timezone'] ?? ''),
            'location' => sanitize_text_field($params['location'] ?? ''),
            'phone' => sanitize_text_field($params['phone'] ?? ''),
            'admin_phone' => sanitize_text_field($params['admin_phone'] ?? ''),
            'client_phone' => sanitize_text_field($params['clientPhone'] ?? ''),
            'created_by' => get_current_user_id(),
        );

        $result = $wpdb->insert($table_name, $data);

        if ($result === false) {
            return new WP_Error('db_insert_error', 'Could not save meeting', array('status' => 500));
        }

        return rest_ensure_response(array('success' => true, 'id' => $wpdb->insert_id));
    }

    public function book_buddy_get_current_user_meetings_callback($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_meetings';
        $current_user_id = get_current_user_id();

        // If user is admin (or can manage options), show ALL meetings (created by me OR public bookings
        if (current_user_can('manage_options')) {
            $query = "SELECT * FROM $table_name ORDER BY meeting_date DESC, id DESC";
        } else {
            $query = $wpdb->prepare("SELECT * FROM $table_name WHERE created_by = %d ORDER BY meeting_date DESC, id DESC", $current_user_id);
        }

        $results = $wpdb->get_results($query, ARRAY_A);
        return rest_ensure_response($results);
    }

    public function book_buddy_get_admin_users()
    {
        $users = get_users(array('role' => 'administrator'));
        $data = array();
        foreach ($users as $user) {
            $data[] = array(
                'id' => $user->ID,
                'nickname' => $user->nickname,
                'display_name' => $user->display_name,
                'user_email' => $user->user_email
            );
        }
        return rest_ensure_response($data);
    }

    public function book_buddy_get_current_user()
    {
        $user = wp_get_current_user();
        $data = array(
            'id' => $user->ID,
            'nickname' => $user->nickname,
            'display_name' => $user->display_name,
            'user_email' => $user->user_email
        );
        return rest_ensure_response($data);
    }

    public function book_buddy_admin_delete_meeting($request)
    {
        global $wpdb;

        $table_name = $wpdb->prefix . 'book_buddy_meetings';
        $params = $request->get_params();
        $id = intval($params['id'] ?? 0);
        if ($id <= 0) {
            return new WP_Error('invalid_id', 'Invalid meeting ID', array('status' => 400));
        }
        $result = $wpdb->delete($table_name, array('id' => $id));
        if ($result === false) {
            return new WP_Error('db_delete_error', 'Could not delete meeting', array('status' => 500));
        }
        return rest_ensure_response(array('success' => true));
    }

    public function book_buddy_get_availability($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_availability';
        $user_id = get_current_user_id();

        $timezone = get_user_meta($user_id, 'book_buddy_timezone', true);

        $results = $wpdb->get_results(
            $wpdb->prepare("SELECT * FROM $table_name WHERE user_id = %d", $user_id)
        );

        $days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        $availability = [];

        // Initialize default structure
        foreach ($days as $day) {
            $availability[$day] = [
                'isAvailable' => false,
                'intervals' => []
            ];
        }

        if ($results) {
            foreach ($results as $row) {
                $day = strtolower($row->day);
                if (isset($availability[$day])) {
                    $availability[$day]['isAvailable'] = true;
                    $availability[$day]['intervals'][] = [
                        'start' => $row->start_time,
                        'end' => $row->end_time
                    ];
                }
            }
        }

        return rest_ensure_response([
            'timezone' => $timezone,
            'availability' => $availability
        ]);
    }

    public function book_buddy_admin_save_availability($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_availability';
        $user_id = get_current_user_id();

        $params = $request->get_params();
        $timezone = sanitize_text_field($params['timezone'] ?? '');
        $availability = $params['availability'] ?? [];

        // Save timezone
        if (!empty($timezone)) {
            update_user_meta($user_id, 'book_buddy_timezone', $timezone);
        }

        // Clear existing availability
        $wpdb->delete($table_name, array('user_id' => $user_id));

        if (!empty($availability) && is_array($availability)) {
            foreach ($availability as $day => $data) {
                // Check if day is available
                $is_available = isset($data['isAvailable']) ? filter_var($data['isAvailable'], FILTER_VALIDATE_BOOLEAN) : false;

                if ($is_available && !empty($data['intervals']) && is_array($data['intervals'])) {
                    foreach ($data['intervals'] as $interval) {
                        $start = sanitize_text_field($interval['start'] ?? '');
                        $end = sanitize_text_field($interval['end'] ?? '');

                        if ($start && $end) {
                            $wpdb->insert(
                                $table_name,
                                array(
                                    'user_id' => $user_id,
                                    'day' => $day,
                                    'start_time' => $start,
                                    'end_time' => $end
                                ),
                                array('%d', '%s', '%s', '%s')
                            );
                        }
                    }
                }
            }
        }

        return rest_ensure_response(array('success' => true));
    }

    public function book_buddy_admin_update_meeting($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_meetings';
        $params = $request->get_params();
        $id = intval($params['id'] ?? 0);
        if ($id <= 0) {
            return new WP_Error('invalid_id', 'Invalid meeting ID', array('status' => 400));
        }

        $data = array();

        if (isset($params['title'])) {
            $data['title'] = sanitize_text_field($params['title']);
        }
        if (isset($params['description'])) {
            $data['description'] = sanitize_textarea_field($params['description']);
        }
        if (isset($params['host'])) {
            $data['host'] = sanitize_text_field($params['host']);
        }
        if (isset($params['meeting_date'])) {
            $data['meeting_date'] = sanitize_text_field($params['meeting_date']);
        }
        if (isset($params['meeting_start_time'])) {
            $data['meeting_start_time'] = sanitize_text_field($params['meeting_start_time']);
        }
        if (isset($params['meeting_duration'])) {
            $data['duration'] = intval($params['meeting_duration']);
        }
        if (isset($params['meetingLink'])) {
            $data['meeting_link'] = esc_url_raw($params['meetingLink']);
        }
        if (isset($params['meeting_type'])) {
            $data['meeting_type'] = sanitize_text_field($params['meeting_type']);
        }
        if (isset($params['timezone'])) {
            $data['timezone'] = sanitize_text_field($params['timezone']);
        }
        if (isset($params['location'])) {
            $data['location'] = sanitize_text_field($params['location']);
        }
        if (isset($params['phone'])) {
            $data['phone'] = sanitize_text_field($params['phone']);
        }
        if (isset($params['admin_phone'])) {
            $data['admin_phone'] = sanitize_text_field($params['admin_phone']);
        }
        if (isset($params['clientPhone'])) {
            $data['client_phone'] = sanitize_text_field($params['clientPhone']);
        }

        if (empty($data)) {
            return rest_ensure_response(array('success' => true));
        }

        $result = $wpdb->update($table_name, $data, array('id' => $id));

        if ($result === false) {
            return new WP_Error('db_update_error', 'Could not update meeting', array('status' => 500));
        }

        return rest_ensure_response(array('success' => true));
    }

    public function book_buddy_get_admin_settings($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_admin_settings';
        $user_id = get_current_user_id();
        $settings = $wpdb->get_row($wpdb->prepare("SELECT * FROM $table_name WHERE user_id = %d", $user_id));

        if (!$settings) {
            return rest_ensure_response(array(
                'user_id' => $user_id,
                'admin_email' => get_option('admin_email'),
                'admin_phone' => ''
            ));
        }

        if (empty($settings->admin_email)) {
            $settings->admin_email = get_option('admin_email');
        }

        return rest_ensure_response($settings);
    }

    public function book_buddy_admin_save_settings($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_admin_settings';
        $user_id = get_current_user_id();

        $admin_email = sanitize_email($request->get_param('admin_email') ?? '');
        $admin_phone = sanitize_text_field($request->get_param('admin_phone') ?? '');

        if (empty($admin_email)) {
            return new WP_Error('invalid_email', 'Invalid admin email', array('status' => 400));
        }
        if (empty($admin_phone)) {
            return new WP_Error('invalid_phone', 'Invalid admin phone', array('status' => 400));
        }

        $exists = $wpdb->get_var($wpdb->prepare("SELECT id FROM $table_name WHERE user_id = %d", $user_id));

        if ($exists) {
            $result = $wpdb->update($table_name, array(
                'admin_email' => $admin_email,
                'admin_phone' => $admin_phone
            ), array('user_id' => $user_id));
        } else {
            $result = $wpdb->insert($table_name, array(
                'user_id' => $user_id,
                'admin_email' => $admin_email,
                'admin_phone' => $admin_phone
            ));
        }

        if ($result === false) {
            return new WP_Error('db_update_error', 'Could not update admin settings', array('status' => 500));
        }
        return rest_ensure_response(array('success' => true));
    }

    public function book_buddy_get_single_meeting($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_meetings';
        $id = $request['id'];

        $query = $wpdb->prepare("SELECT * FROM $table_name WHERE id = %d", $id);
        $result = $wpdb->get_row($query, ARRAY_A);

        if (!$result) {
            return new WP_Error('no_meeting', 'Meeting not found', array('status' => 404));
        }

        return rest_ensure_response($result);
    }

    public function book_buddy_public_get_availability($request)
    {
        global $wpdb;

        // Get Admin ID
        $admin_settings = $wpdb->get_row("SELECT user_id FROM {$wpdb->prefix}book_buddy_admin_settings LIMIT 1");
        $host_id = $admin_settings ? $admin_settings->user_id : 1;

        // Get Availability Rules
        $avail_table = $wpdb->prefix . 'book_buddy_availability';
        $rules_results = $wpdb->get_results(
            $wpdb->prepare("SELECT * FROM $avail_table WHERE user_id = %d", $host_id)
        );

        $days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        $availability = [];
        foreach ($days as $day) {
            $availability[$day] = [
                'isAvailable' => false,
                'intervals' => []
            ];
        }

        if ($rules_results) {
            foreach ($rules_results as $row) {
                $day = strtolower($row->day);
                if (isset($availability[$day])) {
                    $availability[$day]['isAvailable'] = true;
                    $availability[$day]['intervals'][] = [
                        'start' => $row->start_time,
                        'end' => $row->end_time
                    ];
                }
            }
        }

        // Get Existing Meetings
        $meetings_table = $wpdb->prefix . 'book_buddy_meetings';
        $meetings = $wpdb->get_results("SELECT meeting_date, meeting_start_time, duration FROM $meetings_table", ARRAY_A);

        $timezone = get_user_meta($host_id, 'book_buddy_timezone', true);

        return rest_ensure_response([
            'timezone' => $timezone,
            'availability' => $availability,
            'bookings' => $meetings
        ]);
    }

    public function book_buddy_public_create_booking($request)
    {
        global $wpdb;
        $table_name = $wpdb->prefix . 'book_buddy_meetings';
        $params = $request->get_params();

        // Validation
        $required = ['name', 'email', 'date', 'time', 'duration'];
        foreach ($required as $field) {
            if (empty($params[$field])) {
                return new WP_Error('missing_field', "Missing field: $field", array('status' => 400));
            }
        }

        $data = array(
            'title' => sanitize_text_field($params['name']) . ' - Booking',
            'description' => sanitize_textarea_field($params['message'] ?? ''),
            'host' => 'Admin',
            'meeting_date' => sanitize_text_field($params['date']),
            'meeting_start_time' => sanitize_text_field($params['time']),
            'duration' => intval($params['duration']),
            'meeting_link' => '',
            'meeting_type' => 'Public Booking',
            'client_phone' => '',
            'created_by' => 0,
            'timezone' => sanitize_text_field($params['timezone'] ?? ''),
        );

        $result = $wpdb->insert($table_name, $data);
        if ($result === false) {
            return new WP_Error('db_insert_error', 'Could not save booking', array('status' => 500));
        }
        $meeting_id = $wpdb->insert_id;

        // Send Email
        $admin_email = get_option('admin_email');
        $user_email = sanitize_email($params['email']);

        $subject = 'New Booking Confirmation';
        $message = "New booking received from {$params['name']}.\n";
        $message .= "Date: {$params['date']}\n";
        $message .= "Time: {$params['time']}\n";
        $message .= "Message: " . (isset($params['message']) ? $params['message'] : '') . "\n";

        // Generate Google Calendar Link
        $start_datetime = $params['date'] . ' ' . $params['time']; // YYYY-MM-DD HH:MM
        $start_timestamp = strtotime($start_datetime);
        $end_timestamp = $start_timestamp + (intval($params['duration']) * 60);

        $fmt_start = gmdate('Ymd\THis\Z', $start_timestamp);
        $fmt_end = gmdate('Ymd\THis\Z', $end_timestamp);

        $cal_title = urlencode($params['name'] . ' - Booking');
        $cal_details = urlencode("Booking from " . $params['name'] . "\n\n" . ($params['message'] ?? ''));
        $cal_link = "https://calendar.google.com/calendar/render?action=TEMPLATE&text={$cal_title}&dates={$fmt_start}/{$fmt_end}&details={$cal_details}";

        $message .= "\nAdd to Google Calendar: " . $cal_link . "\n";

        wp_mail($admin_email, "New Booking from " . $params['name'], $message);
        wp_mail($user_email, "Booking Confirmation", "Your booking is confirmed.\n\n" . $message);

        return rest_ensure_response(array('success' => true, 'id' => $meeting_id));
    }
}
