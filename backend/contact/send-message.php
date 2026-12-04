<?php
/**
 * STAR LABELS — Endpoint de traitement du formulaire de contact
 * - Requête POST uniquement
 * - Validation serveur + anti-spam + rate limit
 * - Envoi via PHPMailer (SMTP)
 * - Réponse JSON structurée
 *
 * Dépendance : PHPMailer via Composer
 *   composer require phpmailer/phpmailer
 */

declare(strict_types=1);

// ----- Sécurité de base -----
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    send_json(false, 'Méthode non autorisée.', 405);
}

// Charge la configuration privée
$configPath = __DIR__ . '/config.php';
if (!is_file($configPath)) {
    // Pas d'identifiants : on répond une erreur maîtrisée, sans fuite d'info
    send_json(false, 'Service momentanément indisponible.', 500);
}
$config = require $configPath;

// Charge PHPMailer (Composer)
$autoload = __DIR__ . '/vendor/autoload.php';
if (!is_file($autoload)) {
    send_json(false, 'Service momentanément indisponible.', 500);
}
require $autoload;

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as PHPMailerException;

// ----- Helpers -----
function send_json(bool $success, string $message, int $status = 200, array $extra = []): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(array_merge([
        'success' => $success,
        'message' => $message
    ], $extra), JSON_UNESCAPED_UNICODE);
    exit;
}

function sanitize(string $value): string
{
    $value = trim($value);
    $value = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '';
    return $value;
}

function get_str(array $src, string $key, int $max = 2000): string
{
    $v = isset($src[$key]) ? (string) $src[$key] : '';
    $v = sanitize($v);
    if (function_exists('mb_substr')) {
        $v = mb_substr($v, 0, $max);
    } else {
        $v = substr($v, 0, $max);
    }
    return $v;
}

// ----- Anti-spam : honeypot -----
$honeypot = isset($_POST['website']) ? trim((string) $_POST['website']) : '';
if ($honeypot !== '') {
    // On fait semblant d'accepter pour ne pas informer le robot
    send_json(true, 'Votre message a bien été transmis.');
}

// ----- Anti-spam : délai minimal -----
$startedAt = isset($_POST['form_started_at']) ? (int) $_POST['form_started_at'] : 0;
$minSeconds = max(1, (int) ($config['min_seconds'] ?? 3));
if ($startedAt <= 0 || (time() - $startedAt) < $minSeconds) {
    send_json(false, 'Envoi trop rapide. Merci de réessayer.', 429);
}

// ----- Anti-spam : rate limit IP -----
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = $config['rate_limit_file'] ?? (__DIR__ . '/.rate-limit.json');
$rateMax  = (int) ($config['rate_limit_max'] ?? 3);
$rateSecs = (int) ($config['rate_limit_secs'] ?? 600);

$now = time();
$rate = [];
if (is_file($rateFile)) {
    $raw = @file_get_contents($rateFile);
    $decoded = $raw ? json_decode($raw, true) : [];
    if (is_array($decoded)) $rate = $decoded;
}
// Purge des entrées anciennes
foreach ($rate as $k => $timestamps) {
    $rate[$k] = array_values(array_filter((array) $timestamps, fn($t) => ($now - (int)$t) < $rateSecs));
    if (!$rate[$k]) unset($rate[$k]);
}
$ipKey = md5($ip);
$ipCount = isset($rate[$ipKey]) ? count($rate[$ipKey]) : 0;
if ($ipCount >= $rateMax) {
    send_json(false, 'Trop de demandes récentes. Merci de réessayer plus tard.', 429);
}

// ----- Récupération et validation des champs -----
$name        = get_str($_POST, 'name', 120);
$company     = get_str($_POST, 'company', 120);
$email       = get_str($_POST, 'email', 180);
$phone       = get_str($_POST, 'phone', 40);
$requestType = get_str($_POST, 'request_type', 40);
$subject     = get_str($_POST, 'subject', 160);
$product     = get_str($_POST, 'product', 120);
$quantity    = get_str($_POST, 'quantity', 60);
$dimensions  = get_str($_POST, 'dimensions', 120);
$details     = get_str($_POST, 'details', 2000);
$message     = get_str($_POST, 'message', 4000);
$consent     = isset($_POST['consent']) && $_POST['consent'] === 'on';

$errors = [];
if ($name === '' || mb_strlen($name) < 2) $errors['name'] = 'Nom invalide.';
if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) $errors['email'] = 'Adresse e-mail invalide.';
$allowedTypes = ['devis','etiquettes','emballages','processus','rendez-vous','autre'];
if (!in_array($requestType, $allowedTypes, true)) $errors['request_type'] = 'Type de demande invalide.';
if ($subject === '') $errors['subject'] = 'Sujet requis.';
if ($message === '' || mb_strlen($message) < 10) $errors['message'] = 'Message trop court.';
if (!$consent) $errors['consent'] = 'Consentement requis.';

if ($errors) {
    send_json(false, 'Certains champs sont invalides.', 422, ['errors' => $errors]);
}

// ----- Construction du corps du message -----
$mapType = [
    'devis'        => 'Demande de devis',
    'etiquettes'   => 'Impression d’étiquettes',
    'emballages'   => 'Emballages et sachets',
    'processus'    => 'Informations sur les processus de production',
    'rendez-vous'  => 'Demande de rendez-vous',
    'autre'        => 'Autre demande',
];
$typeLabel = $mapType[$requestType] ?? $requestType;

$rows = [
    'Nom'          => $name,
    'Entreprise'   => $company,
    'E-mail'       => $email,
    'Téléphone'    => $phone,
    'Type'         => $typeLabel,
    'Sujet'        => $subject,
    'Produit'      => $product,
    'Quantité'     => $quantity,
    'Dimensions'   => $dimensions,
    'Détails'      => $details,
];
$rows = array_filter($rows, fn($v) => $v !== '');

$htmlBody  = '<h2>Nouveau message — Star Labels</h2><table cellpadding="6" cellspacing="0" border="0" style="font-family:Arial,sans-serif;font-size:14px;">';
foreach ($rows as $label => $value) {
    $htmlBody .= '<tr><td style="background:#f3f3f3;font-weight:bold;">' . htmlspecialchars($label, ENT_QUOTES, 'UTF-8') . '</td><td>' . nl2br(htmlspecialchars($value, ENT_QUOTES, 'UTF-8')) . '</td></tr>';
}
$htmlBody .= '</table><h3>Message</h3><p style="font-family:Arial,sans-serif;font-size:14px;">' . nl2br(htmlspecialchars($message, ENT_QUOTES, 'UTF-8')) . '</p>';

$textBody  = "Nouveau message — Star Labels\n\n";
foreach ($rows as $label => $value) {
    $textBody .= $label . ': ' . $value . "\n";
}
$textBody .= "\nMessage:\n" . $message . "\n";

// ----- Envoi via PHPMailer -----
$mail = new PHPMailer(true);
try {
    $mail->isSMTP();
    $mail->Host       = $config['smtp_host'];
    $mail->SMTPAuth   = true;
    $mail->Username   = $config['smtp_username'];
    $mail->Password   = $config['smtp_password'];
    $mail->SMTPSecure = $config['smtp_secure'] === 'ssl'
        ? PHPMailer::ENCRYPTION_SMTPS
        : PHPMailer::ENCRYPTION_STARTTLS;
    $mail->Port       = (int) $config['smtp_port'];
    $mail->CharSet    = 'UTF-8';

    $mail->setFrom($config['from_email'], $config['from_name']);
    $mail->addAddress($config['to_email'], $config['to_name']);
    $mail->addReplyTo($email, $name);

    $mail->isHTML(true);
    $mail->Subject = '[Star Labels] ' . $typeLabel . ' — ' . $subject;
    $mail->Body    = $htmlBody;
    $mail->AltBody = $textBody;

    $mail->send();
} catch (PHPMailerException $e) {
    // Journal privé (sans exposer les identifiants)
    $logFile = $config['log_file'] ?? (__DIR__ . '/.contact.log');
    @file_put_contents($logFile, date('c') . ' | SMTP ERROR | ' . $e->getMessage() . PHP_EOL, FILE_APPEND);
    send_json(false, 'L’envoi du message a échoué. Merci de réessayer plus tard.', 500);
}

// ----- Mise à jour du rate limit (après succès) -----
$rate[$ipKey][] = $now;
@file_put_contents($rateFile, json_encode($rate), LOCK_EX);

// ----- Succès -----
send_json(true, 'Votre message a bien été transmis. Merci de nous avoir contactés.');