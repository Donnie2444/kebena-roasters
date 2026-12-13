<?php
declare(strict_types=1);
date_default_timezone_set('Europe/Zagreb');
session_start();

/* Kebena Roasters – contact form handler.
   Free hosting blocks PHP mail(), so every valid message is saved to a private
   file on the server (messages/inbox.csv), which the site owner reads in the
   host's File Manager. The folder is closed to visitors by its .htaccess file. */

const MIN_SECONDS_BETWEEN_MESSAGES = 30;   // simple spam limit per visitor
const MIN_FILL_SECONDS = 3;                // a real person needs a few seconds to fill the form
const INBOX_DIR = __DIR__ . '/messages';
const INBOX_FILE = INBOX_DIR . '/inbox.csv';

$subjects = ['General question', 'Order request', 'Wholesale', 'Visit or tasting'];

function clean_line(string $v): string {    // one line, no control characters
    return trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $v) ?? '');
}
function text_len(string $v): int {         // works with or without the mbstring extension
    return function_exists('mb_strlen') ? mb_strlen($v, 'UTF-8') : strlen($v);
}
function back(string $query): void {        // return to the contact page
    header('Location: contact.html' . ($query !== '' ? '?' . $query : ''));
    exit;
}
function csv_safe(string $v): string {      // stop spreadsheet formula injection
    return preg_match('/^[=+\-@\t\r]/', $v) ? "'" . $v : $v;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    back('');
}

$name    = clean_line((string)($_POST['name'] ?? ''));
$email   = clean_line((string)($_POST['email'] ?? ''));
$subject = clean_line((string)($_POST['subject'] ?? ''));
$message = trim(str_replace("\r\n", "\n", (string)($_POST['message'] ?? '')));
$ts      = (int)($_POST['ts'] ?? 0);

// Hidden "website" field: real people leave it empty, bots fill it in.
if (($_POST['website'] ?? '') !== '') {
    back('sent=1');
}

$errors = [];
if ($ts <= 0 || (time() * 1000 - $ts) / 1000 < MIN_FILL_SECONDS) {
    $errors[] = 'fast';
}
if (isset($_SESSION['last_sent']) && time() - $_SESSION['last_sent'] < MIN_SECONDS_BETWEEN_MESSAGES) {
    $errors[] = 'wait';
}
if (text_len($name) < 2 || text_len($name) > 80) {
    $errors[] = 'name';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || text_len($email) > 120) {
    $errors[] = 'email';
}
if (!in_array($subject, $subjects, true)) {
    $subject = $subjects[0];
}
if (text_len($message) < 10 || text_len($message) > 3000) {
    $errors[] = 'message';
}
if ($errors) {
    back('error=' . implode(',', $errors));
}

// Save the message.
if (!is_dir(INBOX_DIR)) {
    @mkdir(INBOX_DIR, 0750, true);
}
$guard = INBOX_DIR . '/.htaccess';
if (!file_exists($guard)) {
    @file_put_contents($guard, "Require all denied\nDeny from all\n");
}
$new = !file_exists(INBOX_FILE);
$fh = @fopen(INBOX_FILE, 'ab');
if ($fh === false) {
    back('error=mail');
}
flock($fh, LOCK_EX);
if ($new) {
    fwrite($fh, "\xEF\xBB\xBF");   // UTF-8 marker so Excel shows Amharic and accents correctly
    fputcsv($fh, ['Received', 'Name', 'Email', 'Topic', 'Message']);
}
fputcsv($fh, [date('Y-m-d H:i'), csv_safe($name), csv_safe($email), $subject, csv_safe($message)]);
flock($fh, LOCK_UN);
fclose($fh);

$_SESSION['last_sent'] = time();
back('sent=1');
