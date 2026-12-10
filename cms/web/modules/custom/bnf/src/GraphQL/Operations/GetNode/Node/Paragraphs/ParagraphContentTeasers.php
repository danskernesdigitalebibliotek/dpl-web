<?php declare(strict_types=1);

namespace Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs;

/**
 * @property string $id
 * @property string $__typename
 * @property \Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\UnderlinedTitle\Text|null $underlinedTitle
 * @property bool|null $showSubtitles
 * @property bool|null $verticalListing
 * @property \Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\MoreLink\Link|null $moreLink
 * @property array<int, string|null>|null $contentReferenceUuids
 */
class ParagraphContentTeasers extends \Spawnia\Sailor\ObjectLike
{
    /**
     * @param string $id
     * @param \Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\UnderlinedTitle\Text|null $underlinedTitle
     * @param bool|null $showSubtitles
     * @param bool|null $verticalListing
     * @param \Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\MoreLink\Link|null $moreLink
     * @param array<int, string|null>|null $contentReferenceUuids
     */
    public static function make(
        $id,
        $underlinedTitle = 'Special default value that allows Sailor to differentiate between explicitly passing null and not passing a value at all.',
        $showSubtitles = 'Special default value that allows Sailor to differentiate between explicitly passing null and not passing a value at all.',
        $verticalListing = 'Special default value that allows Sailor to differentiate between explicitly passing null and not passing a value at all.',
        $moreLink = 'Special default value that allows Sailor to differentiate between explicitly passing null and not passing a value at all.',
        $contentReferenceUuids = 'Special default value that allows Sailor to differentiate between explicitly passing null and not passing a value at all.',
    ): self {
        $instance = new self;

        if ($id !== self::UNDEFINED) {
            $instance->__set('id', $id);
        }
        $instance->__typename = 'ParagraphContentTeasers';
        if ($underlinedTitle !== self::UNDEFINED) {
            $instance->__set('underlinedTitle', $underlinedTitle);
        }
        if ($showSubtitles !== self::UNDEFINED) {
            $instance->__set('showSubtitles', $showSubtitles);
        }
        if ($verticalListing !== self::UNDEFINED) {
            $instance->__set('verticalListing', $verticalListing);
        }
        if ($moreLink !== self::UNDEFINED) {
            $instance->__set('moreLink', $moreLink);
        }
        if ($contentReferenceUuids !== self::UNDEFINED) {
            $instance->__set('contentReferenceUuids', $contentReferenceUuids);
        }

        return $instance;
    }

    protected function converters(): array
    {
        /** @var array<string, \Spawnia\Sailor\Convert\TypeConverter>|null $converters */
        static $converters;

        return $converters ??= [
            'id' => new \Spawnia\Sailor\Convert\NonNullConverter(new \Spawnia\Sailor\Convert\IDConverter),
            '__typename' => new \Spawnia\Sailor\Convert\NonNullConverter(new \Spawnia\Sailor\Convert\StringConverter),
            'underlinedTitle' => new \Spawnia\Sailor\Convert\NullConverter(new \Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\UnderlinedTitle\Text),
            'showSubtitles' => new \Spawnia\Sailor\Convert\NullConverter(new \Spawnia\Sailor\Convert\BooleanConverter),
            'verticalListing' => new \Spawnia\Sailor\Convert\NullConverter(new \Spawnia\Sailor\Convert\BooleanConverter),
            'moreLink' => new \Spawnia\Sailor\Convert\NullConverter(new \Drupal\bnf\GraphQL\Operations\GetNode\Node\Paragraphs\MoreLink\Link),
            'contentReferenceUuids' => new \Spawnia\Sailor\Convert\NullConverter(new \Spawnia\Sailor\Convert\ListConverter(new \Spawnia\Sailor\Convert\NullConverter(new \Spawnia\Sailor\Convert\StringConverter))),
        ];
    }

    public static function endpoint(): string
    {
        return 'bnf';
    }

    public static function config(): string
    {
        return \Safe\realpath(__DIR__ . '/../../../../../../sailor.php');
    }
}
