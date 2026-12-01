<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\HtmlString;

/**
 * Lines of a real source file for the code panels, read when the page renders.
 *
 * highlight() cuts a line into tokens and escapes each one with e() before it wraps keywords,
 * strings, comments and function calls in the .k, .s, .c and .f spans. The only markup in the
 * result is those spans, whatever the source file contains.
 */
final class SourceExcerpt
{
    private const KEYWORDS = [
        'abstract', 'array', 'as', 'bool', 'break', 'case', 'catch', 'class', 'const', 'continue',
        'default', 'do', 'echo', 'else', 'elseif', 'enum', 'extends', 'false', 'final', 'finally',
        'float', 'fn', 'for', 'foreach', 'function', 'if', 'implements', 'int', 'interface', 'match',
        'mixed', 'namespace', 'new', 'null', 'private', 'protected', 'public', 'readonly', 'return',
        'self', 'static', 'string', 'switch', 'throw', 'trait', 'true', 'try', 'use', 'void', 'while',
    ];

    // A comment, a quoted string, a variable, a name followed by "(", any other name, anything else.
    private const TOKEN = '~(?<comment>//.*)'
        .'|(?<string>\'(?:[^\'\\\\]|\\\\.)*\'|"(?:[^"\\\\]|\\\\.)*")'
        .'|(?<variable>\$\w+)'
        .'|(?<call>[A-Za-z_]\w*(?=\())'
        .'|(?<name>[A-Za-z_]\w*)'
        .'|[^\'"/$A-Za-z_]+|.~su';

    /**
     * Lines $from to $to of $path, keyed by their line number. Missing lines come back empty,
     * and so does every line of a missing or unreadable file, so the page still renders.
     *
     * @return array<int, string>
     */
    public static function lines(string $path, int $from, int $to): array
    {
        $source = is_readable($path) ? (file($path, FILE_IGNORE_NEW_LINES) ?: []) : [];
        $lines = [];

        foreach (range($from, $to) as $number) {
            $lines[$number] = rtrim($source[$number - 1] ?? '', "\r");
        }

        return $lines;
    }

    /** One PHP line as escaped HTML with syntax colouring. */
    public static function highlight(string $line): HtmlString
    {
        $html = preg_replace_callback(self::TOKEN, static function (array $token): string {
            $text = (string) $token[0];
            $class = match (true) {
                $token['comment'] !== null => 'c',
                $token['string'] !== null => 's',
                in_array($text, self::KEYWORDS, true) && ($token['call'] ?? $token['name']) !== null => 'k',
                $token['call'] !== null => 'f',
                default => null,
            };

            return $class === null ? e($text) : '<span class="'.$class.'">'.e($text).'</span>';
        }, $line, flags: PREG_UNMATCHED_AS_NULL);

        // Invalid UTF-8 stops the pattern; the line is still shown, escaped and uncoloured.
        return new HtmlString($html ?? e($line));
    }
}
