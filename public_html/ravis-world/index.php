<?php
header('Content-Type: text/html; charset=utf-8');
echo str_replace('<head>', '<head><base href="../">', file_get_contents(__DIR__ . '/../index.html'));
