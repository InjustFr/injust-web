<?php

declare(strict_types=1);

namespace App\Seo\Application\EditPageSeo;

use App\Seo\Application\PageSeoView;
use App\Seo\Domain\PageSeoRepository;
use App\Shared\Application\Transaction;

final readonly class EditPageSeoHandler
{
    public function __construct(
        private PageSeoRepository $pages,
        private Transaction $transaction,
    ) {
    }

    public function __invoke(EditPageSeo $command): PageSeoView
    {
        $page = $this->pages->get($command->key);
        $page->edit($command->title, $command->description);
        $this->pages->save($page);
        $this->transaction->commit();

        return PageSeoView::of($page);
    }
}
