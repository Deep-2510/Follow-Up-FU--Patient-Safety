<?php
function required($value) {
    return isset($value) && trim($value) !== "";
}
function isEmail($value) {
    return filter_var($value, FILTER_VALIDATE_EMAIL) !== false;
}