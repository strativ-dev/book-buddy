<!DOCTYPE html>
<html <?php language_attributes(); ?>>
<head>
    <meta charset="<?php bloginfo('charset'); ?>">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?php echo esc_html(get_bloginfo('name') . ' - Meeting Details'); ?></title>
    <?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
    <div id="book-buddy-public-view" class="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div class="animate-pulse flex flex-col items-center">
            <div class="h-8 w-8 bg-gray-300 rounded-full mb-4"></div>
            <div class="h-4 w-32 bg-gray-300 rounded"></div>
        </div>
    </div>
    <?php wp_footer(); ?>
</body>
</html>
