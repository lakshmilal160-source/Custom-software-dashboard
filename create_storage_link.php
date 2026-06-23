<?php

$target = __DIR__ . '/storage/app/public';
$link = __DIR__ . '/public/storage';

if (!file_exists($link)) {
    symlink($target, $link);
    echo "✅ The [public/storage] symbolic link has been created.";
} else {
    echo "⚠️ The [public/storage] link already exists.";
}
