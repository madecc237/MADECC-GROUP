<?php
/**
 * Plugin Name: KRR Group Portal & School Management Embed
 * Plugin URI:  https://krrgroup.online
 * Description: Easily embed the KRR Group Engineering Portal, Developer API Platform, and School Management System inside any WordPress page using [krr_portal] or [krr_school_portal].
 * Version:     1.0.0
 * Author:      KRR Group / Kasah Rodrick Reboya
 * License:     GPLv2 or later
 */

if (!defined('ABSPATH')) {
    exit;
}

add_action('admin_menu', function () {
    add_options_page(
        'KRR Portal Settings',
        'KRR Group Portal',
        'manage_options',
        'krr-portal-settings',
        'krr_portal_settings_page'
    );
});

add_action('admin_init', function () {
    register_setting('krr_portal_options', 'krr_portal_base_url', [
        'type' => 'string',
        'sanitize_callback' => 'esc_url_raw',
        'default' => 'https://krrgroup.online',
    ]);
});

function krr_portal_settings_page() {
    ?>
    <div class="wrap">
        <h1>KRR Group &amp; School Portal Integration</h1>
        <p>Enter the URL where your Node/Vercel/Netlify/cPanel app is hosted (for example <code>https://portal.yourdomain.com</code>).</p>
        <form method="post" action="options.php">
            <?php settings_fields('krr_portal_options'); ?>
            <table class="form-table">
                <tr>
                    <th scope="row"><label for="krr_portal_base_url">Portal Application URL</label></th>
                    <td>
                        <input type="url" id="krr_portal_base_url" name="krr_portal_base_url"
                               value="<?php echo esc_attr(get_option('krr_portal_base_url', 'https://krrgroup.online')); ?>"
                               class="regular-text" placeholder="https://portal.yourdomain.com" />
                    </td>
                </tr>
            </table>
            <?php submit_button(); ?>
        </form>
        <hr />
        <h2>Available Shortcodes</h2>
        <ul>
            <li><code>[krr_portal]</code> — Embeds the full portal homepage</li>
            <li><code>[krr_portal path="/school"]</code> — Embeds the School &amp; Campus Portal</li>
            <li><code>[krr_portal path="/admissions"]</code> — Embeds the Online Student Admissions Form</li>
            <li><code>[krr_portal path="/developers"]</code> — Embeds the Developer API Platform</li>
            <li><code>[krr_school_portal]</code> — Shortcut for the School Management Portal</li>
        </ul>
    </div>
    <?php
}

function krr_portal_render_shortcode($atts = []) {
    $atts = shortcode_atts([
        'path' => '/',
        'height' => '920px',
    ], $atts, 'krr_portal');

    $base = rtrim(get_option('krr_portal_base_url', 'https://krrgroup.online'), '/');
    $path = '/' . ltrim((string) $atts['path'], '/');
    $src = esc_url($base . $path);
    $height = esc_attr($atts['height']);

    return sprintf(
        '<div style="width:100%%;border-radius:16px;overflow:hidden;border:1px solid #262B37;background:#0D0F12;"><iframe src="%s" style="width:100%%;height:%s;border:0;display:block;" loading="lazy" allow="clipboard-write"></iframe></div>',
        $src,
        $height
    );
}

add_shortcode('krr_portal', 'krr_portal_render_shortcode');
add_shortcode('krr_school_portal', function ($atts = []) {
    $atts['path'] = '/school';
    return krr_portal_render_shortcode($atts);
});
