# Vitacrux local customer accounts

The independent frontend uses a local-only server bridge to authenticate WooCommerce customers. The WordPress MU plugin validates passwords and reset keys with WordPress/WooCommerce; the browser never receives the bridge key or the WordPress session token.

## Local configuration

- Frontend: `http://127.0.0.1:3200/account`
- Sign in: `/account/login`
- Create account: `/account/register`
- Password recovery: `/account/forgot-password`
- WordPress REST bridge: `http://localhost:8080/wp-json/vitacrux-local/v1/account/`
- MU plugin source: `E:\我的程序\vitacrux-woo\wp-content\mu-plugins\vitacrux-account-api.php`

`WOO_ACCOUNT_BRIDGE_KEY` in the untracked `.env.local` must match the value returned by the local-only PHP key file at `wp-content/.vitacrux-account-key.php`. Keep both values private. The WordPress plugin rejects non-local WordPress environments. WooCommerce's “Allow customers to create an account on the My Account page” option is enabled on the local Docker site.

The account pages are marked `noindex`. Sessions are stored in an HttpOnly, SameSite=Lax cookie and expire after eight hours. Login attempts and account actions are rate-limited in WordPress transients. Admin and shop-manager accounts are deliberately excluded from this customer login surface.

The account area includes an overview, recent order history, saved billing/shipping addresses, and customer profile details. Order and address data are read from the signed-in WooCommerce customer record. Customers can add or update billing and shipping addresses, edit their first name and last name, change their email (current password required), and change their password (current password required, minimum 12 characters). Email changes take effect immediately in this local store. Password changes invalidate existing sessions and require signing in again. Checkout and payments are not connected yet.

## Email and scope

Password recovery uses WordPress's reset-key flow and `wp_mail`. Local SMTP delivery has not been configured or verified, so a reset email may not arrive until a local mail service is configured.

Checkout, payment, and cart are not connected to this frontend yet.
