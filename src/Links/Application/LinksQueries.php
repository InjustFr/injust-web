<?php

declare(strict_types=1);

namespace App\Links\Application;

interface LinksQueries
{
    /** @return list<BioLinkView> */
    public function links(): array;

    /** @return list<BioLinkView> */
    public function visibleLinks(): array;
}
