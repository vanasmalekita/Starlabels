<?php
/**
 * STAR LABELS — Configuration serveur (à remplir par l'administrateur)
 * Fichier à renommer en config.php et à protéger (hors dépôt public).
 */

return [
    // --- SMTP ---
    'smtp_host'        => 'smtp.example.com',
    'smtp_port'        => 587,               // 587 (TLS) ou 465 (SSL)
    'smtp_secure'      => 'tls',             // 'tls' ou 'ssl'
    'smtp_username'    => 'no-reply@example.com',
    'smtp_password'    => 'REMPLACER_PAR_MOT_DE_PASSE',

    // --- Adresses ---
    'from_email'       => 'no-reply@example.com',
    'from_name'        => 'Star Labels — Site',
    'to_email'         => 'contact@example.com',   // destinataire réel
    'to_name'          => 'Star Labels',

    // --- Limites anti-spam ---
    'min_seconds'      => 3,                 // délai minimal entre ouverture et soumission
    'rate_limit_file'  => __DIR__ . '/.rate-limit.json',
    'rate_limit_max'   => 3,                 // max soumissions
    'rate_limit_secs'  => 600,               // sur 10 minutes

    // --- Journal ---
    'log_file'         => __DIR__ . '/.contact.log',

    // --- Divers ---
    'debug'            => false,             // passer à true uniquement en dev local
];