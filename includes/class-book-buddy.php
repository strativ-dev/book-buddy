<?php

class Book_Buddy
{

    public function __construct()
    {
        $this->load_dependencies();
        $this->init_components();
    }

    private function load_dependencies()
    {
        $root_path = dirname(dirname(__FILE__));
        require_once $root_path . '/admin/class-book-buddy-admin.php';
        require_once $root_path . '/public/class-book-buddy-public.php';
        require_once $root_path . '/api/class-book-buddy-api.php';
    }

    private function init_components()
    {
        $admin = new Book_Buddy_Admin();
        $admin->init();

        $public = new Book_Buddy_Public();
        $public->init();

        $api = new Book_Buddy_Api();
        $api->init();
    }
}
