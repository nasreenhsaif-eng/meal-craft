<?php

namespace App\Enums;

enum AffiliateNetwork: string
{
    case AmazonOnelink = 'amazon_onelink';
    case Iherb = 'iherb';
    case Impact = 'impact';
    case Awin = 'awin';
    case Cj = 'cj';
    case Direct = 'direct';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
